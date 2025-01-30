import { useState } from "react";
import { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Json } from "@/integrations/supabase/types";

type MessageType = "text" | "image" | "audio" | "emoji";

type MessageData = {
  id: string;
  content: string | null;
  file_url: string | null;
  type: MessageType;
  created_at: string;
  profile_data: Json | null;
  user_id?: string;
  room_id?: string;
  group_id?: string;
  reply_to?: string | null;
  sender_id?: string;
  receiver_id?: string;
  group_name?: string | null;
  group_image_url?: string | null;
  is_group?: boolean | null;
  last_message?: string | null;
  last_message_time?: string | null;
  read_at?: string | null;
};

interface UseMessagesProps {
  tableName: 'messages' | 'direct_messages';
  conditions: {
    userId?: string;
    room_id?: string;
    group_id?: string;
  };
}

export function useMessages({ tableName, conditions }: UseMessagesProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const { toast } = useToast();

  const fetchMessages = async () => {
    try {
      let query = supabase.from(tableName).select('*', { count: 'exact' });

      if (tableName === 'direct_messages' && conditions.userId) {
        query = query.or(`sender_id.eq.${conditions.userId},receiver_id.eq.${conditions.userId}`);
      } else {
        if (conditions.room_id) {
          query = query.eq('room_id', conditions.room_id);
        }
        if (conditions.group_id) {
          query = query.eq('group_id', conditions.group_id);
        }
      }

      const { data, error, count } = await query
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      if (!data) {
        setMessages([]);
        setMessageCount(0);
        return;
      }

      const formattedMessages = data.map((msg: any) => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: msg.sender_id || msg.user_id || '',
        timestamp: new Date(msg.created_at).toLocaleTimeString(),
        type: msg.type as Message['type'],
        profile: msg.profile_data as Message['profile'],
        replyTo: msg.reply_to
      }));

      setMessages(formattedMessages);
      setMessageCount(count || 0);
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