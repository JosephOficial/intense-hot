
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { fetchMessages, sendMessage } from "@/services/chat/ChatService";
import { safeGet } from "@/utils/supabaseHelpers";

export const useMessages = (roomId: string, groupId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        setLoading(true);
        const data = await fetchMessages(roomId, groupId);
        setMessages(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load messages'));
      } finally {
        setLoading(false);
      }
    };

    loadMessages();

    // Subscribe to new messages
    const subscription = supabase
      .channel(`messages:${roomId}:${groupId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const newMessage: Message = {
            id: safeGet(payload.new, 'id', ''),
            content: safeGet(payload.new, 'content', ''),
            sender: safeGet(payload.new, 'user_id', ''),
            timestamp: safeGet(payload.new, 'created_at', ''),
            type: safeGet(payload.new, 'type', 'text') as "text" | "image" | "audio" | "emoji",
            profile: safeGet(payload.new, 'profile_data', null),
            file_url: safeGet(payload.new, 'file_url', undefined)
          };

          // Handle reply_to if present
          if (payload.new.reply_to) {
            const replyToMessage = messages.find(m => m.id === payload.new.reply_to);
            if (replyToMessage) {
              newMessage.replyTo = replyToMessage;
            }
          }

          setMessages((prev) => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [roomId, groupId]);

  const handleSendMessage = async (
    content: string,
    userId: string,
    type: "text" | "image" | "audio" | "emoji" = "text",
    profile: any = null,
    replyTo?: string,
    fileUrl?: string
  ) => {
    try {
      const newMessage = await sendMessage(
        roomId,
        groupId,
        content,
        userId,
        type,
        profile,
        replyTo,
        fileUrl
      );

      if (newMessage) {
        setMessages((prev) => [...prev, newMessage]);
      }
      
      return newMessage;
    } catch (err) {
      console.error('Error sending message:', err);
      return null;
    }
  };

  return {
    messages,
    loading,
    error,
    sendMessage: handleSendMessage,
  };
};
