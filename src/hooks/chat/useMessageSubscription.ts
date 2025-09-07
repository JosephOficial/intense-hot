import { useEffect } from "react";
import { Message } from "@/components/chat/types";
import { supabase } from "@/integrations/supabase/client";

interface UseMessageSubscriptionProps {
  tableName: 'messages' | 'direct_messages' | 'group_messages';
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
    // Skip if missing required data
    if (tableName === 'direct_messages' && (!conditions.userId || !conditions.partnerId)) {
      console.warn('[useMessageSubscription] Missing userId or partnerId for direct_messages');
      return;
    }
    
    console.log('[useMessageSubscription] Setting up subscription for:', tableName, conditions);
    
    let filter = '';
    let channelName = '';
    
    if (tableName === 'direct_messages') {
      const userId = conditions.userId;
      filter = `or(and(sender_id.eq.${userId},receiver_id.eq.${conditions.partnerId}),and(sender_id.eq.${conditions.partnerId},receiver_id.eq.${userId}))`;
      channelName = `direct_messages_${userId}_${conditions.partnerId}`;
    } else if (tableName === 'group_messages') {
      const entries = Object.entries(conditions);
      filter = entries.map(([key, value]) => `${key}.eq.${value}`).join(',');
      channelName = `group_messages_${Object.values(conditions).join('_')}`;
    } else {
      const entries = Object.entries(conditions);
      filter = entries.map(([key, value]) => `${key}.eq.${value}`).join(',');
      channelName = `${tableName}_${Object.values(conditions).join('_')}`;
    }

    console.log('[useMessageSubscription] Channel details:', { tableName, channelName, filter });

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: tableName,
          filter: filter
        },
        (payload) => {
          console.log('[useMessageSubscription] Real-time event:', payload.eventType, payload);
          
          if (payload.eventType === 'DELETE') {
            onDeleteMessages();
          } else if (payload.eventType === 'INSERT') {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: tableName === 'direct_messages' 
                ? payload.new.sender_id 
                : payload.new.user_id,
              timestamp: new Date(payload.new.created_at).toISOString(),
              type: (tableName === 'group_messages' ? payload.new.message_type : payload.new.type) as Message["type"],
              profile: payload.new.profile_data,
              replyTo: payload.new.reply_to
            };
            console.log('[useMessageSubscription] Calling onNewMessage with:', newMessage);
            onNewMessage(newMessage);
          } else if (payload.eventType === 'UPDATE') {
            // For updates, we might want to refresh messages
            console.log('[useMessageSubscription] Message updated, calling onDeleteMessages to refresh');
            onDeleteMessages();
          }
        }
      )
      .subscribe();

    return () => {
      console.log('[useMessageSubscription] Cleaning up subscription:', channelName);
      supabase.removeChannel(channel);
    };
  }, [tableName, JSON.stringify(conditions), onNewMessage, onDeleteMessages]);
}