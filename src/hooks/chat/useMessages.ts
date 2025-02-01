import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { Database } from "@/integrations/supabase/types";

type MessageRow = Database['public']['Tables']['messages']['Row'];
type DirectMessageRow = Database['public']['Tables']['direct_messages']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface BaseMessage {
  id: string;
  content: string | null;
  file_url: string | null;
  created_at: string;
  type: string;
  profile_data: Profile | null;
}

interface GroupMessage extends BaseMessage {
  user_id: string;
  group_id: string;
  room_id: string;
  reply_to?: string | null;
}

interface DirectMessage extends BaseMessage {
  sender_id: string;
  receiver_id: string;
  read_at?: string | null;
}

type MessageData = GroupMessage | DirectMessage;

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
        profile: msg.profile_data,
        replyTo: null,
        read: 'read_at' in msg ? !!msg.read_at : undefined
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