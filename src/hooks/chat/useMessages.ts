
import { useState, useEffect } from "react";
import { useProfile } from "../useProfile";
import { useMessageSubscription } from "./useMessageSubscription";
import { Message, Reply, SimpleReply } from "../chat/types";
import { getMessagesForRoom } from "@/services/chat/ChatService";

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
      user_id: '',
      file_url: null,
      display_name: '',
    } as SimpleReply : null;

    return {
      id: msg.id,
      content: msg.content,
      created_at: new Date(msg.created_at),
      type: msg.type,
      file_url: msg.file_url,
      user_id: msg.user_id,
      room_id: msg.room_id,
      group_id: msg.group_id,
      display_name: msg.profile_data?.full_name || 'Unknown',
      avatar_url: msg.profile_data?.avatar_url || null,
      reply_to: replyTo,
      is_sender: userProfile ? msg.user_id === userProfile.id : false,
    };
  };

  const { latestMessage } = useMessageSubscription(
    roomId,
    groupId,
    (newMessage) => {
      const transformedMessage = transformMessage(newMessage);
      
      setMessages((prev) => {
        // Check if message already exists to prevent duplicates
        const exists = prev.some((m) => m.id === transformedMessage.id);
        if (exists) return prev;
        return [...prev, transformedMessage];
      });
    }
  );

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
