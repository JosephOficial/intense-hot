import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";
import { useMessages } from "./chat/useMessages";
import { usePresence } from "./chat/usePresence";
import { useMessageSubscription } from "./chat/useMessageSubscription";

export function useChatRoom(groupId: string) {
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const user = useUser();
  const { toast } = useToast();

  const { messages, setMessages, messageCount, setMessageCount, fetchMessages } = useMessages({
    tableName: 'messages',
    conditions: { group_id: groupId }
  });

  const { onlineUsers } = usePresence('online_users');

  useMessageSubscription({
    tableName: 'messages',
    conditions: { group_id: groupId },
    onNewMessage: (newMessage) => {
      setMessages(prev => [...prev, newMessage]);
      setMessageCount(prev => prev + 1);
    },
    onDeleteMessages: () => {
      setMessages([]);
      setMessageCount(0);
    }
  });

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const { error } = await supabase
        .from('messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          group_id: groupId,
          room_id: '1',
          user_id: user.id,
          type,
          profile_data: profile,
          reply_to: replyTo?.id || null
        });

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
    refetchMessages: fetchMessages,
    user
  };
}