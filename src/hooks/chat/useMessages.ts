
import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMessageSubscription } from "./useMessageSubscription";
import { Message } from "./types";
import { getMessages, sendMessage, transformMessage } from "@/services/chat/ChatService";

export function useMessages(roomId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Use react-query to fetch messages
  const { data, isLoading: queryLoading, error: queryError } = useQuery({
    queryKey: ['messages', roomId],
    queryFn: () => getMessages(roomId),
    enabled: !!roomId,
  });

  // Update messages when data is loaded
  useEffect(() => {
    if (data) {
      setMessages(data);
      setIsLoading(false);
    }
  }, [data]);

  // Set error state when query fails
  useEffect(() => {
    if (queryError) {
      setError(queryError as Error);
      setIsLoading(false);
    }
  }, [queryError]);

  // Subscribe to new messages
  useEffect(() => {
    if (!roomId) return;

    const handleNewMessage = (message: Message) => {
      setMessages((prev) => [...prev, message]);
    };

    const subscription = useMessageSubscription(roomId, handleNewMessage);

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [roomId]);

  // Send message function
  const sendNewMessage = useCallback(
    async (content: string, type: 'text' | 'image' | 'audio' = 'text', metadata?: any) => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) throw new Error("User not authenticated");

        const messageData = {
          content,
          type,
          metadata,
          room_id: roomId,
          sender_id: userData.user.id,
        };

        const newMessage = await sendMessage(messageData);
        return transformMessage(newMessage);
      } catch (err) {
        setError(err as Error);
        throw err;
      }
    },
    [roomId]
  );

  return {
    messages,
    isLoading,
    error,
    sendMessage: sendNewMessage,
  };
}
