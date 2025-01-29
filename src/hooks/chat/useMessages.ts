import { useState } from "react";
import { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Json } from "@/integrations/supabase/types";
import { PostgrestFilterBuilder } from "@supabase/postgrest-js";
import { Database } from "@/integrations/supabase/types";

interface BaseMessage {
  id: string;
  content: string | null;
  file_url: string | null;
  type: string;
  created_at: string;
  profile_data: Json | null;
}

interface DirectMessage extends BaseMessage {
  sender_id: string;
  receiver_id: string;
  group_name: string | null;
  group_image_url: string | null;
  is_group: boolean | null;
  last_message: string | null;
  last_message_time: string | null;
  read_at: string | null;
}

interface GroupMessage extends BaseMessage {
  user_id: string;
  room_id: string;
  group_id: string;
  reply_to: string | null;
}

type MessageConditions = {
  userId?: string;
  room_id?: string;
  group_id?: string;
};

interface UseMessagesProps {
  tableName: 'messages' | 'direct_messages';
  conditions: MessageConditions;
}

export function useMessages({ tableName, conditions }: UseMessagesProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const { toast } = useToast();

  const fetchMessages = async () => {
    try {
      type TableType = DirectMessage | GroupMessage;
      let query = supabase.from(tableName);

      if (tableName === 'direct_messages' && conditions.userId) {
        query = query
          .select('*')
          .or(`sender_id.eq.${conditions.userId},receiver_id.eq.${conditions.userId}`) as PostgrestFilterBuilder<Database['public']['Tables'][typeof tableName]>;
      } else {
        query = query.select('*');
        if (conditions.room_id) {
          query = query.eq('room_id', conditions.room_id) as PostgrestFilterBuilder<Database['public']['Tables'][typeof tableName]>;
        }
        if (conditions.group_id) {
          query = query.eq('group_id', conditions.group_id) as PostgrestFilterBuilder<Database['public']['Tables'][typeof tableName]>;
        }
      }

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      if (!data) {
        setMessages([]);
        setMessageCount(0);
        return;
      }

      const formattedMessages = data.map((msg: TableType) => {
        const sender = 'sender_id' in msg 
          ? msg.sender_id 
          : 'user_id' in msg 
            ? msg.user_id 
            : '';

        return {
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender,
          timestamp: new Date(msg.created_at).toLocaleTimeString(),
          type: msg.type as Message["type"],
          profile: msg.profile_data as Message["profile"],
          replyTo: 'reply_to' in msg ? msg.reply_to : undefined
        };
      });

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