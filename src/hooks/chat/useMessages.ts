import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { Database } from "@/integrations/supabase/types";

type MessageRow = Database['public']['Tables']['messages']['Row'];
type DirectMessageRow = Database['public']['Tables']['direct_messages']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

// Base message type with common properties
type BaseMessageData = {
  id: string;
  content: string | null;
  file_url: string | null;
  created_at: string;
  type: string;
  profile_data: Record<string, any> | null;
};

// Discriminated union for different message types
type MessageData = BaseMessageData & (
  | { user_id: string; sender_id?: never; group_id?: string; room_id?: string; reply_to?: string | null }
  | { sender_id: string; receiver_id?: string; user_id?: never }
);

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

      const formattedMessages: Message[] = (data || []).map((msg: MessageData) => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: 'user_id' in msg ? msg.user_id : msg.sender_id,
        timestamp: new Date(msg.created_at).toISOString(),
        type: msg.type as Message["type"],
        profile: msg.profile_data as Profile | null,
        replyTo: 'reply_to' in msg && msg.reply_to ? {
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
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  return { messages, loading, fetchMessages, setMessages };
}