import { useState } from "react";
import { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

interface UseMessagesProps {
  tableName: 'messages' | 'direct_messages';
  conditions: Record<string, any>;
}

export function useMessages({ tableName, conditions }: UseMessagesProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const { toast } = useToast();

  const fetchMessages = async () => {
    try {
      let query = supabase.from(tableName).select('*');

      // Apply each condition separately to avoid deep recursion
      for (const [key, value] of Object.entries(conditions)) {
        if (tableName === 'direct_messages' && key === 'userId' && value) {
          query = query.or(`sender_id.eq.${value},receiver_id.eq.${value}`);
        } else {
          query = query.eq(key, value);
        }
      }

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = (data || []).map((msg: any) => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: msg.sender_id || msg.user_id,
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
  };

  return {
    messages,
    setMessages,
    messageCount,
    setMessageCount,
    fetchMessages
  };
}