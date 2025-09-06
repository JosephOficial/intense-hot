import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';

export function useDirectMessageCounts() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const user = useUser();

  const fetchUnreadCount = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('direct_messages')
      .select('id')
      .eq('receiver_id', user.id)
      .is('read_at', null);

    if (error) {
      console.error('Error fetching unread count:', error);
      return;
    }

    const count = data?.length || 0;
    setUnreadCount(count);
    setHasNewMessages(count > 0);
  }, [user]);

  const markMessagesAsRead = useCallback(async (senderId: string) => {
    if (!user) return;

    await supabase
      .from('direct_messages')
      .update({ read_at: new Date().toISOString() })
      .eq('receiver_id', user.id)
      .eq('sender_id', senderId)
      .is('read_at', null);

    // Refresh count after marking as read
    fetchUnreadCount();
  }, [user, fetchUnreadCount]);

  useEffect(() => {
    if (!user) return;

    fetchUnreadCount();

    // Subscribe to new messages
    const channel = supabase
      .channel('direct_message_counts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchUnreadCount();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'direct_messages',
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchUnreadCount();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchUnreadCount]);

  return {
    unreadCount,
    hasNewMessages,
    markMessagesAsRead,
    refreshCount: fetchUnreadCount
  };
}