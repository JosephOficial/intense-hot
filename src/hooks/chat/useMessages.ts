import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { Database } from "@/integrations/supabase/types";

type MessageRow = Database['public']['Tables']['messages']['Row'];
type DirectMessageRow = Database['public']['Tables']['direct_messages']['Row'];

interface BaseMessage {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: Message["type"];
  profile: Message["profile"];
  replyTo: Omit<Message, "replyTo"> | null;
}

export function useMessages(tableName: 'messages' | 'direct_messages', conditions: Record<string, any>) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      let query = supabase.from(tableName).select('*');

      Object.entries(conditions).forEach(([key, value]) => {
        if (value) {
          query = query.eq(key, value);
        }
      });

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = (data || []).map((msg: MessageRow | DirectMessageRow) => {
        const baseMessage: BaseMessage = {
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: 'user_id' in msg ? msg.user_id : msg.sender_id,
          timestamp: new Date(msg.created_at).toISOString(),
          type: msg.type as Message["type"],
          profile: null,
          replyTo: null
        };

        // Handle profile data
        if (msg.profile_data) {
          baseMessage.profile = typeof msg.profile_data === 'string' 
            ? JSON.parse(msg.profile_data)
            : msg.profile_data;
        }

        // Handle reply_to if it exists
        if ('reply_to' in msg && msg.reply_to) {
          baseMessage.replyTo = {
            id: msg.reply_to,
            content: '',
            sender: '',
            timestamp: '',
            type: 'text',
            profile: null
          };
        }

        return baseMessage as Message;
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