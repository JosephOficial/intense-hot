
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

// Import Message type but define simpler types for internal use
import { Message } from "@/components/chat/types";

type MessageRow = Database['public']['Tables']['messages']['Row'];
type DirectMessageRow = Database['public']['Tables']['direct_messages']['Row'];
type TableName = 'messages' | 'direct_messages';

interface MessageConditions {
  [key: string]: string | number | boolean | null;
}

// Simplified reply structure to avoid circular references and excessive type instantiation
interface SimpleReply {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "audio" | "image" | "emoji";
  profile: Record<string, any> | null;
}

export function useMessages(tableName: TableName, initialConditions: MessageConditions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    try {
      let query = supabase.from(tableName).select('*');

      Object.entries(initialConditions).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          query = query.eq(key, value);
        }
      });

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = [];
      
      // Process each message one by one to avoid circular references
      if (data && Array.isArray(data)) {
        for (const msg of data) {
          // Process reply data to avoid circular references
          let replyToData: SimpleReply | null = null;
          
          if ('reply_to' in msg && msg.reply_to) {
            replyToData = {
              id: msg.reply_to,
              content: '',
              sender: '',
              timestamp: '',
              type: 'text',
              profile: null
            };
          }
          
          // Create message with simple reply structure
          formattedMessages.push({
            id: msg.id,
            content: msg.content || ('file_url' in msg ? msg.file_url : '') || '',
            sender: 'user_id' in msg ? msg.user_id : ('sender_id' in msg ? msg.sender_id : ''),
            timestamp: new Date(msg.created_at).toISOString(),
            type: (msg.type || 'text') as Message["type"],
            profile: msg.profile_data ? 
              (typeof msg.profile_data === 'string' ? 
                JSON.parse(msg.profile_data) : 
                msg.profile_data
              ) : null,
            replyTo: replyToData
          });
        }
      }

      setMessages(formattedMessages);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  return { messages, loading, fetchMessages, setMessages };
}
