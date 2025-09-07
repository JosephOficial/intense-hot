import { useState, useCallback, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";
import { useMessageHandling } from "./chat/useMessageHandling";

export function useChatRoom(groupId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers] = useState(new Set<string>());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useUser();
  const { toast } = useToast();
  const { handleSendMessage } = useMessageHandling(groupId, user, setMessages, setMessageCount, setReplyTo);

  const refetchMessages = useCallback(async () => {
    if (!groupId) {
      console.log("[useChatRoom] No groupId provided");
      return;
    }

    console.log("[useChatRoom] Fetching messages for groupId:", groupId);
    
    try {
      setIsLoading(true);
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('group_id', groupId)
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
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Erro",
        description: `Falha ao carregar mensagens: ${error.message || 'Erro desconhecido'}`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [groupId, toast]);

  // Auto-load messages and setup real-time subscription
  useEffect(() => {
    if (!groupId) return;
    
    console.log("[useChatRoom] Setting up room:", groupId);
    refetchMessages();

    // Setup real-time subscription for new messages
    const channel = supabase
      .channel(`room_${groupId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`
        },
        (payload) => {
          console.log("[useChatRoom] Real-time new message:", payload);
          
          // Only add if it's not from the current user (to avoid duplicates)
          if (payload.new.user_id !== user?.id) {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: payload.new.user_id,
              timestamp: new Date(payload.new.created_at).toISOString(),
              type: payload.new.type as Message["type"],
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
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`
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
  }, [groupId, refetchMessages, user?.id]);

  return {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages,
    isLoading
  };
}