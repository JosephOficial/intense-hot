import { useEffect } from "react";
import { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";

interface UseMessageSubscriptionProps {
  tableName: 'messages' | 'direct_messages';
  conditions: Record<string, any>;
  onNewMessage: (message: Message) => void;
  onDeleteMessages: () => void;
}

export function useMessageSubscription({
  tableName,
  conditions,
  onNewMessage,
  onDeleteMessages
}: UseMessageSubscriptionProps) {
  useEffect(() => {
    let filter = '';
    
    if (tableName === 'direct_messages') {
      const userId = conditions.userId;
      filter = `or(and(sender_id.eq.${userId},receiver_id.eq.${conditions.partnerId}),and(sender_id.eq.${conditions.partnerId},receiver_id.eq.${userId}))`;
    } else {
      const entries = Object.entries(conditions);
      filter = entries.map(([key, value]) => `${key}.eq.${value}`).join(',');
    }

    // Create unique channel ID to prevent conflicts
    const channelId = `${tableName}_${JSON.stringify(conditions)}_${Date.now()}`;
    
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: tableName,
          filter: filter
        },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            onDeleteMessages();
          } else if (payload.eventType === 'INSERT') {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: tableName === 'direct_messages' ? payload.new.sender_id : payload.new.user_id,
              timestamp: new Date(payload.new.created_at).toLocaleTimeString(),
              type: payload.new.type as Message["type"],
              profile: payload.new.profile_data,
              replyTo: payload.new.reply_to
            };
            onNewMessage(newMessage);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tableName, JSON.stringify(conditions)]);
}