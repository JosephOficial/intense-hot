import { useState, useCallback, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";
import { useMessageSubscription } from "./chat/useMessageSubscription";

export function useGroupChat(groupId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers] = useState(new Set<string>());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useUser();
  const { toast } = useToast();

  const refetchMessages = useCallback(async () => {
    if (!groupId) return;

    console.log("[useGroupChat] Fetching messages for groupId:", groupId);
    
    try {
      setIsLoading(true);
      const { data: messagesData, error: messagesError } = await supabase
        .from('group_messages')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      console.log("[useGroupChat] Fetched messages:", messagesData?.length || 0);

      const formattedMessages: Message[] = messagesData.map(msg => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: msg.user_id,
        timestamp: new Date(msg.created_at).toISOString(),
        type: msg.message_type as Message["type"],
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
      console.log("[useGroupChat] Messages set:", formattedMessages.length);
    } catch (error) {
      console.error('Error fetching group messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar mensagens do grupo",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [groupId, toast]);

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para enviar mensagens",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile) {
        toast({
          title: "Erro",
          description: "Perfil não encontrado",
          variant: "destructive",
        });
        return;
      }

      const messageData = {
        content: type === 'text' || type === 'emoji' ? content : fileUrl,
        group_id: groupId,
        user_id: user.id,
        message_type: type,
        profile_data: profile,
        reply_to: replyTo?.id || null
      };

      const { data: insertedMessage, error: messageError } = await supabase
        .from('group_messages')
        .insert(messageData)
        .select()
        .single();

      if (messageError) throw messageError;

      console.log('[useGroupChat] Message sent successfully:', insertedMessage);
      setReplyTo(null);

    } catch (error) {
      console.error('Error sending group message:', error);
      
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  // Real-time subscription for new group messages
  useMessageSubscription({
    tableName: 'group_messages',
    conditions: { group_id: groupId },
    onNewMessage: (newMessage) => {
      console.log("[useGroupChat] New message received:", newMessage);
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
      console.log("[useGroupChat] Messages deleted, refetching...");
      refetchMessages();
    }
  });

  // Auto-load messages when groupId changes
  useEffect(() => {
    if (groupId) {
      console.log("[useGroupChat] useEffect triggered for groupId:", groupId);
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