
import { useState, useEffect } from 'react';
import { Message } from '@/components/chat/types';
import { fetchMessages, sendMessage } from '@/services/chat/ChatService';
import { supabase } from '@/integrations/supabase/client';

interface UseMessagesProps {
  roomId: string;
}

export const useMessages = ({ roomId }: UseMessagesProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);

  // Fetch initial messages
  useEffect(() => {
    const getMessages = async () => {
      setIsLoading(true);
      try {
        const fetchedMessages = await fetchMessages({ roomId });
        setMessages(fetchedMessages);
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (roomId) {
      getMessages();
    }
  }, [roomId]);

  // Subscribe to new messages
  useEffect(() => {
    if (!roomId) return;

    const subscription = supabase
      .channel(`room-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`
        },
        (payload) => {
          try {
            // Parse profile data
            let profile = null;
            if (payload.new.profile_data) {
              profile = {
                id: payload.new.profile_data.id || '',
                full_name: payload.new.profile_data.full_name || '',
                avatar_url: payload.new.profile_data.avatar_url || '',
                is_couple: payload.new.profile_data.is_couple || false,
                partner_avatar_url: payload.new.profile_data.partner_avatar_url || ''
              };
            }

            // Parse reply data
            let replyTo = null;
            if (payload.new.reply_to) {
              try {
                if (typeof payload.new.reply_to === 'string') {
                  replyTo = JSON.parse(payload.new.reply_to);
                }
              } catch (e) {
                console.error('Error parsing reply_to in subscription:', e);
              }
            }

            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content,
              sender: payload.new.user_id,
              timestamp: payload.new.created_at,
              type: payload.new.type as Message['type'],
              fileUrl: payload.new.file_url || '',
              profile,
              replyTo
            };

            setMessages((prev) => [...prev, newMessage]);
          } catch (error) {
            console.error('Error processing new message:', error);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [roomId]);

  // Send a message
  const handleSendMessage = async (messageData: Omit<Message, 'id' | 'timestamp'>) => {
    try {
      const sentMessage = await sendMessage({
        message: messageData,
        roomId
      });
      
      // The sent message will be added via the subscription
      setReplyingTo(null);
      return sentMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  return {
    messages,
    isLoading,
    sendMessage: handleSendMessage,
    replyingTo,
    setReplyingTo,
  };
};
