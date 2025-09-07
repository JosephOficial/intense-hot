
import { useState, useCallback, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";
import { useMessageHandling } from "./chat/useMessageHandling";
import { useMessageSubscription } from "./chat/useMessageSubscription";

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
    if (!groupId) return;

    console.log("[useChatRoom] Fetching messages for groupId:", groupId);
    
    try {
      setIsLoading(true);
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      console.log("[useChatRoom] Fetched messages:", messagesData?.length || 0);

      const formattedMessages: Message[] = messagesData.map(msg => ({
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
      console.log("[useChatRoom] Messages set:", formattedMessages.length);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar mensagens",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [groupId, toast]);

  // Real-time subscription for new messages
  useMessageSubscription({
    tableName: 'messages',
    conditions: { group_id: groupId },
    onNewMessage: (newMessage) => {
      console.log("[useChatRoom] New message received:", newMessage);
      setMessages(prev => {
        // Avoid duplicates
        const exists = prev.some(msg => msg.id === newMessage.id);
        if (exists) return prev;
        
        const updated = [...prev, newMessage];
        setMessageCount(updated.length);
        return updated;
      });
    },
    onDeleteMessages: () => {
      console.log("[useChatRoom] Messages deleted, refetching...");
      refetchMessages();
    }
  });

  // Auto-load messages when groupId changes
  useEffect(() => {
    if (groupId) {
      console.log("[useChatRoom] useEffect triggered for groupId:", groupId);
      refetchMessages();
    }
  }, [groupId, refetchMessages]);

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
