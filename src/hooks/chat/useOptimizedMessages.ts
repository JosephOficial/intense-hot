import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import { MessageType, Message } from "../../components/chat/types";
import { fetchMessages, sendMessage } from "@/services/chat/ChatService";
import { debounce } from "@/utils/performanceHelpers";

export function useOptimizedMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { id: roomId } = useParams<{ id: string }>();

  // Memoize the room ID to prevent unnecessary re-renders
  const memoizedRoomId = useMemo(() => roomId, [roomId]);

  // Debounced message loading to prevent excessive API calls
  const debouncedLoadMessages = useMemo(
    () => debounce(async (roomIdParam: string) => {
      if (!roomIdParam) return;
      
      setIsLoading(true);
      try {
        const fetchedMessages = await fetchMessages(roomIdParam);
        setMessages(fetchedMessages);
        setError(null);
      } catch (err) {
        console.error("Error fetching messages:", err);
        setError(err instanceof Error ? err : new Error("Failed to fetch messages"));
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  // Load messages with useCallback to prevent re-creation
  const loadMessages = useCallback(async () => {
    if (memoizedRoomId) {
      await debouncedLoadMessages(memoizedRoomId);
    }
  }, [memoizedRoomId, debouncedLoadMessages]);

  // Load messages on mount and room change
  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Optimized addMessage function with memoized dependencies
  const addMessage = useCallback(async (
    content: string,
    type: MessageType = "text",
    file_url?: string,
    replyToMessageId?: string,
    isTemporary?: boolean
  ) => {
    if (!memoizedRoomId) return;
    
    try {
      const newMessage = await sendMessage({
        content,
        type,
        room_id: memoizedRoomId,
        file_url: file_url,
        reply_to: replyToMessageId,
        is_temporary: isTemporary
      });
      
      // Find reply message if needed - optimized with early return
      let replyToMessage: Message | undefined;
      if (replyToMessageId) {
        replyToMessage = messages.find(m => m.id === replyToMessageId);
      }
      
      // Optimized state update using functional update
      setMessages(prev => {
        // Check for duplicates to prevent duplicate messages
        if (prev.some(m => m.id === newMessage.id)) {
          return prev;
        }
        
        return [
          ...prev,
          {
            ...newMessage,
            timestamp: new Date().toISOString(),
            replyTo: replyToMessage ? {
              id: replyToMessage.id,
              content: replyToMessage.content,
              sender: replyToMessage.sender,
              timestamp: replyToMessage.timestamp,
              type: replyToMessage.type as MessageType,
              profile: replyToMessage.profile,
            } : undefined
          }
        ];
      });
      
      return newMessage;
    } catch (err) {
      console.error("Error sending message:", err);
      setError(err instanceof Error ? err : new Error("Failed to send message"));
      throw err;
    }
  }, [memoizedRoomId, messages]);

  // Memoize return value to prevent unnecessary re-renders
  return useMemo(() => ({
    messages,
    addMessage,
    isLoading,
    error
  }), [messages, addMessage, isLoading, error]);
}