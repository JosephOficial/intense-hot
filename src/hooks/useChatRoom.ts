import { useState, useCallback } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";

export function useChatRoom(groupId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers] = useState(new Set<string>());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const user = useUser();
  const { toast } = useToast();

  const refetchMessages = useCallback(async () => {
    if (!groupId) return;

    try {
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      const formattedMessages: Message[] = messagesData.map(msg => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: msg.user_id,
        timestamp: new Date(msg.created_at).toISOString(),
        type: msg.type as Message["type"],
        profile: msg.profile_data,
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
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar mensagens",
        variant: "destructive",
      });
    }
  }, [groupId, toast]);

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user || !groupId) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const messageData = {
        content: type === 'text' || type === 'emoji' ? content : null,
        file_url: fileUrl || null,
        user_id: user.id,
        group_id: groupId,
        room_id: groupId,
        type,
        profile_data: profile,
        reply_to: replyTo?.id || null
      };

      const { error } = await supabase
        .from('messages')
        .insert(messageData);

      if (error) throw error;
      
      setReplyTo(null);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  return {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages
  };
}