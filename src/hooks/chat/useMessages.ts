import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Message, BaseMessageWithoutReply } from "@/components/chat/types";
import { Database } from "@/integrations/supabase/types";

type MessageRow = Database['public']['Tables']['messages']['Row'];
type DirectMessageRow = Database['public']['Tables']['direct_messages']['Row'];
type TableName = 'messages' | 'direct_messages';

// Explicitly define the conditions type to avoid recursive type definitions
interface MessageConditions {
  [key: string]: string | number | boolean | null;
}

export function useMessages(tableName: TableName, initialConditions: MessageConditions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      let query = supabase.from(tableName).select('*');

      // Apply conditions to query
      Object.entries(initialConditions).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          query = query.eq(key, value);
        }
      });

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = (data || []).map((msg: MessageRow | DirectMessageRow) => {
        const baseMessage: BaseMessageWithoutReply = {
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: 'user_id' in msg ? msg.user_id : msg.sender_id,
          timestamp: new Date(msg.created_at).toISOString(),
          type: msg.type as Message["type"],
          profile: null,
        };

        if (msg.profile_data) {
          baseMessage.profile = typeof msg.profile_data === 'string' 
            ? JSON.parse(msg.profile_data)
            : msg.profile_data;
        }

        const message: Message = {
          ...baseMessage,
          replyTo: null
        };

        if ('reply_to' in msg && msg.reply_to) {
          message.replyTo = {
            id: msg.reply_to,
            content: '',
            sender: '',
            timestamp: '',
            type: 'text',
            profile: null
          };
        }

        return message;
      });

      setMessages(formattedMessages);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  return { messages, loading, fetchMessages, setMessages };
}