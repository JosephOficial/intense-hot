
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { MessageType, Message } from "../../components/chat/types";
import { fetchMessages, sendMessage } from "@/services/chat/ChatService";

export function useMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { id: roomId } = useParams<{ id: string }>();

  // Fetch messages initially
  useEffect(() => {
    const loadMessages = async () => {
      if (!roomId) return;
      
      setIsLoading(true);
      try {
        const fetchedMessages = await fetchMessages(roomId);
        setMessages(fetchedMessages);
        setError(null);
      } catch (err) {
        console.error("Error fetching messages:", err);
        setError(err instanceof Error ? err : new Error("Failed to fetch messages"));
      } finally {
        setIsLoading(false);
      }
    };
    
    loadMessages();
  }, [roomId]);

  // Send a new message
  const addMessage = async (
    content: string,
    type: MessageType = "text",
    file_url?: string,
    replyToMessageId?: string
  ) => {
    if (!roomId) return;
    
    try {
      const newMessage = await sendMessage({
        content,
        type,
        room_id: roomId,
        file_url: file_url,
        reply_to: replyToMessageId,
      });
      
      // If there was a reply, find the original message
      let replyToMessage: Message | undefined;
      if (replyToMessageId) {
        replyToMessage = messages.find(m => m.id === replyToMessageId);
      }
      
      // Update local messages state
      setMessages(prev => [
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
      ]);
      
      return newMessage;
    } catch (err) {
      console.error("Error sending message:", err);
      setError(err instanceof Error ? err : new Error("Failed to send message"));
      throw err;
    }
  };

  return {
    messages,
    addMessage,
    isLoading,
    error
  };
}
