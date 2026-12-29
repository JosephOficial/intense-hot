import { useState, useCallback, useEffect, useMemo } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";
import { useMessageHandling } from "./chat/useMessageHandling";
import { debounce } from "@/utils/performanceHelpers";

export function useChatRoom(groupId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers] = useState(new Set<string>());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useUser();
  const { toast } = useToast();
  const { handleSendMessage } = useMessageHandling(groupId, user, setMessages, setMessageCount, setReplyTo);

  // Memoize groupId to prevent unnecessary re-renders
  const memoizedGroupId = useMemo(() => groupId, [groupId]);

  // Debounced refetch to prevent excessive API calls
  const debouncedRefetch = useMemo(
    () => debounce(async (gId: string) => {
      if (!gId) {
        console.log("[useChatRoom] No groupId provided");
        return;
      }

      console.log("[useChatRoom] Fetching messages for groupId:", gId);
      
      try {
        setIsLoading(true);
        const { data: messagesData, error: messagesError } = await supabase
          .from('messages')
          .select('*')
          .eq('room_id', gId)
          .order('created_at', { ascending: true });

        if (messagesError) {
          console.error("[useChatRoom] Fetch error:", messagesError);
          throw messagesError;
        }

        console.log("[useChatRoom] Fetched messages:", messagesData?.length || 0, messagesData);

        const formattedMessages: Message[] = (messagesData || []).map(msg => ({
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: msg.user_id,
          timestamp: new Date(msg.created_at).toISOString(),
          type: msg.type as Message["type"],
          highlightPeppers: (msg as any).highlight_peppers ?? null,
          profile: typeof msg.profile_data === 'string' ? JSON.parse(msg.profile_data) : msg.profile_data,
          replyTo: msg.reply_to ? {
            id: msg.reply_to,
            content: '',
            sender: '',
            timestamp: '',
            type: 'text',
            profile: null,
            replyTo: null
          } : null
        }));

        setMessages(formattedMessages);
        setMessageCount(formattedMessages.length);
        console.log("[useChatRoom] Messages set successfully:", formattedMessages.length);
      } catch (error: any) {
        console.error('Error fetching messages:', error);
        toast({
          title: "Erro",
          description: `Falha ao carregar mensagens: ${error.message || 'Erro desconhecido'}`,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }, 300),
    [toast]
  );

  const refetchMessages = useCallback(async () => {
    await debouncedRefetch(memoizedGroupId);
  }, [debouncedRefetch, memoizedGroupId]);

  // Auto-load messages and setup real-time subscription with optimizations
  useEffect(() => {
    if (!memoizedGroupId) return;
    
    console.log("[useChatRoom] Setting up room:", memoizedGroupId);
    refetchMessages();

    // Setup real-time subscription for new messages with optimized handlers
    // Unique channel id avoids cross-mount conflicts that block realtime updates
    const channel = supabase
      .channel(`room_${memoizedGroupId}_${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${memoizedGroupId}`
        },
        (payload) => {
          console.log("[useChatRoom] Real-time new message:", payload);
          
          const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: payload.new.user_id,
              timestamp: new Date(payload.new.created_at).toISOString(),
              type: payload.new.type as Message["type"],
              highlightPeppers: payload.new.highlight_peppers ?? null,
              profile: typeof payload.new.profile_data === 'string' ? JSON.parse(payload.new.profile_data) : (payload.new.profile_data as any),
              replyTo: payload.new.reply_to ? {
                id: payload.new.reply_to,
                content: '',
                sender: '',
                timestamp: '',
                type: 'text',
                profile: null,
              replyTo: null
            } : null
          };
          
          setMessages(prev => {
            // Check if message already exists to avoid duplicates
            if (prev.some(m => m.id === newMessage.id)) {
              return prev;
            }
            return [...prev, newMessage];
          });
          setMessageCount(prev => prev + 1);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${memoizedGroupId}`
        },
        () => {
          console.log("[useChatRoom] Messages deleted, refetching...");
          refetchMessages();
        }
      )
      .subscribe();

    return () => {
      console.log("[useChatRoom] Cleaning up subscription");
      supabase.removeChannel(channel);
    };
  }, [memoizedGroupId, refetchMessages, user?.id]);

  // Memoize return value to prevent unnecessary re-renders
  return useMemo(() => ({
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages,
    isLoading
  }), [messages, messageCount, onlineUsers, replyTo, setReplyTo, handleSendMessage, user, refetchMessages, isLoading]);
}