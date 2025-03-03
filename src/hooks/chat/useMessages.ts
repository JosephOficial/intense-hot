
import { useState, useEffect } from "react";
import { useProfile } from "../useProfile";
import { useMessageSubscription } from "./useMessageSubscription";
import { Message } from "@/components/chat/types";

// Define the missing types that are referenced but not available
interface SimpleReply {
  id: string;
  content: string;
  type: string;
  user_id: string;
  file_url: string | null;
  display_name: string;
}

interface Reply {
  id: string;
  content: string;
  type: string;
  file_url: string | null;
  user_id: string;
  profile_data?: {
    full_name?: string;
    avatar_url?: string;
  } | null;
}

// Simple mock for the missing service
const getMessagesForRoom = async (roomId: string, groupId: string, page: number, pageSize: number) => {
  console.warn('getMessagesForRoom is a mock function in an unused file');
  return { data: [], error: null };
};

export function useMessages(roomId: string, groupId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userProfile } = useProfile();
  const PAGE_SIZE = 50;

  // Fix for excessive type instantiation by simplifying the reply structure
  const transformReply = (reply: Reply | null): SimpleReply | null => {
    if (!reply) return null;
    
    return {
      id: reply.id,
      content: reply.content,
      type: reply.type,
      file_url: reply.file_url,
      user_id: reply.user_id,
      display_name: reply.profile_data?.full_name || 'Unknown',
    };
  };

  const transformMessage = (msg: any): Message => {
    // Instead of recursively transforming replies, use a simplified approach
    const replyTo = msg.reply_to ? {
      id: msg.reply_to,
      content: '',
      type: '',
      sender: '', // Changed from user_id to match Message type
      timestamp: '', // Added to match Message type
      profile: null, // Added to match Message type
    } as any : null;

    return {
      id: msg.id,
      content: msg.content,
      sender: msg.user_id,
      timestamp: new Date(msg.created_at).toISOString(),
      type: msg.type as "text" | "audio" | "image" | "emoji",
      profile: msg.profile_data || null,
      replyTo: replyTo,
    };
  };

  // Fix the useMessageSubscription call by creating a mock
  const useMessageSubscriptionMock = (roomId: string, groupId: string, callback: (msg: any) => void) => {
    console.warn('useMessageSubscription is mocked in an unused file');
    return { latestMessage: null };
  };
  
  // Use our mock instead
  const { latestMessage } = useMessageSubscriptionMock(roomId, groupId, (newMessage) => {
    const transformedMessage = transformMessage(newMessage);
    setMessages((prev) => {
      const exists = prev.some((m) => m.id === transformedMessage.id);
      if (exists) return prev;
      return [...prev, transformedMessage];
    });
  });

  useEffect(() => {
    if (roomId && groupId) {
      loadMessages();
    }
  }, [roomId, groupId]);

  useEffect(() => {
    if (latestMessage) {
      const transformedMessage = transformMessage(latestMessage);
      
      setMessages((prev) => {
        // Check if message already exists
        const exists = prev.some((m) => m.id === transformedMessage.id);
        if (exists) return prev;
        return [...prev, transformedMessage];
      });
    }
  }, [latestMessage]);

  const loadMessages = async (reset = true) => {
    try {
      if (reset) {
        setLoading(true);
        setPage(1);
        setHasMore(true);
      } else {
        setLoadingMoreMessages(true);
      }

      const pageToLoad = reset ? 1 : page;
      const { data, error } = await getMessagesForRoom(
        roomId,
        groupId,
        pageToLoad,
        PAGE_SIZE
      );

      if (error) {
        setError(error.message);
        return;
      }

      // Process the messages after fetching
      const transformedMessages = data.map(transformMessage);
      
      setMessages((prev) => {
        if (reset) return transformedMessages;
        // Merge without duplicates
        const existingIds = new Set(prev.map((m) => m.id));
        const newMessages = transformedMessages.filter(
          (m) => !existingIds.has(m.id)
        );
        return [...prev, ...newMessages];
      });

      setHasMore(data.length === PAGE_SIZE);
      if (!reset) {
        setPage((p) => p + 1);
      }
    } catch (err) {
      console.error("Error loading messages:", err);
      setError("Failed to load messages");
    } finally {
      setLoading(false);
      setLoadingMoreMessages(false);
    }
  };

  const loadMoreMessages = () => {
    if (!loadingMoreMessages && hasMore) {
      loadMessages(false);
    }
  };

  return {
    messages,
    loading,
    loadingMoreMessages,
    hasMore,
    error,
    loadMoreMessages,
    refreshMessages: () => loadMessages(true),
  };
}
