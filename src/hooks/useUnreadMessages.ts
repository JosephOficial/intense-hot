import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';

export function useUnreadMessages() {
  const [unreadCount, setUnreadCount] = useState(0);
  const user = useUser();

  useEffect(() => {
    if (!user?.id) return;

    const fetchUnreadCount = async () => {
      try {
        // Count unread direct messages
        const { count: directCount } = await supabase
          .from('direct_messages')
          .select('*', { count: 'exact', head: true })
          .eq('receiver_id', user.id)
          .is('read_at', null);

        // Count unread group messages (assuming we track last read per user)
        const { data: groupMessages, count: groupCount } = await supabase
          .from('group_messages')
          .select('*', { count: 'exact', head: true })
          .neq('user_id', user.id)
          .order('created_at', { ascending: false });

        const total = (directCount || 0) + (groupCount || 0);
        setUnreadCount(total);
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();

    // Subscribe to new direct messages
    const directChannel = supabase
      .channel('unread_direct_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `receiver_id=eq.${user.id}`
        },
        (payload) => {
          setUnreadCount(prev => prev + 1);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'direct_messages',
          filter: `receiver_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.new.read_at && !payload.old.read_at) {
            setUnreadCount(prev => Math.max(0, prev - 1));
          }
        }
      )
      .subscribe();

    // Subscribe to new group messages
    const groupChannel = supabase
      .channel('unread_group_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'group_messages'
        },
        (payload) => {
          if (payload.new.user_id !== user.id) {
            setUnreadCount(prev => prev + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(directChannel);
      supabase.removeChannel(groupChannel);
    };
  }, [user?.id]);

  const markDirectMessageAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('direct_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('id', messageId)
        .eq('receiver_id', user?.id);
      
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const markAllDirectMessagesAsRead = async (senderId: string) => {
    try {
      await supabase
        .from('direct_messages')  
        .update({ read_at: new Date().toISOString() })
        .eq('sender_id', senderId)
        .eq('receiver_id', user?.id)
        .is('read_at', null);

      // Recalculate unread count
      const { count } = await supabase
        .from('direct_messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user?.id)
        .is('read_at', null);

      setUnreadCount(count || 0);
    } catch (error) {
      console.error('Error marking all messages as read:', error);
    }
  };

  return {
    unreadCount,
    markDirectMessageAsRead,
    markAllDirectMessagesAsRead
  };
}