
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "../../components/chat/types";
import { fetchMessages, sendMessage } from "@/services/chat/ChatService";

export function useMessages(groupId: string, limit = 50) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const [newMessageCount, setNewMessageCount] = useState(0);

  // Initial fetch
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setLoading(true);
        const fetchedMessages = await fetchMessages(groupId, limit, 0);
        setMessages(fetchedMessages);
        setOffset(fetchedMessages.length);
        setHasMore(fetchedMessages.length === limit);
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [groupId, limit]);

  // Subscribe to new messages
  useEffect(() => {
    const subscription = supabase
      .channel(`messages:${groupId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `group_id=eq.${groupId}`
      }, (payload) => {
        const newMessage = {
          id: payload.new.id,
          content: payload.new.content || '',
          sender: payload.new.user_id,
          timestamp: new Date(payload.new.created_at).toISOString(),
          type: payload.new.type as Message["type"],
          profile: payload.new.profile_data,
          replyTo: payload.new.reply_to ? {
            id: payload.new.reply_to,
            content: '',
            sender: '',
            timestamp: '',
            type: 'text',
            profile: null
          } : null
        };

        setMessages(prev => [newMessage, ...prev]);
        setNewMessageCount(prev => prev + 1);
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [groupId]);

  const loadMore = async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);
      const moreMessages = await fetchMessages(groupId, limit, offset);
      
      if (moreMessages.length === 0) {
        setHasMore(false);
      } else {
        setMessages(prev => [...prev, ...moreMessages]);
        setOffset(prev => prev + moreMessages.length);
        setHasMore(moreMessages.length === limit);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  };

  return {
    messages,
    loading,
    error,
    hasMore,
    loadMore,
    newMessageCount,
    setMessages,
    setNewMessageCount
  };
}
