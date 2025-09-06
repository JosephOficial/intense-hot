import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useUnreadMessageCounts() {
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCounts = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setTotalUnreadCount(0);
          return;
        }

        // Count unread direct messages
        const { count: directCount, error: directError } = await supabase
          .from('direct_messages')
          .select('*', { count: 'exact', head: true })
          .eq('receiver_id', user.id)
          .is('read_at', null);

        if (directError) {
          console.error('Error fetching direct message count:', directError);
          return;
        }

        // For now, set total to direct messages count
        // TODO: Add group messages unread count when implemented
        setTotalUnreadCount(directCount || 0);

      } catch (error) {
        console.error('Error in fetchUnreadCounts:', error);
        setTotalUnreadCount(0);
      }
    };

    fetchUnreadCounts();

    // Subscribe to changes in direct messages
    const directMessagesChannel = supabase
      .channel('unread_direct_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
        },
        () => {
          fetchUnreadCounts();
        }
      )
      .subscribe();

    // Subscribe to changes in group messages  
    const groupMessagesChannel = supabase
      .channel('unread_group_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_messages',
        },
        () => {
          fetchUnreadCounts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(directMessagesChannel);
      supabase.removeChannel(groupMessagesChannel);
    };
  }, []);

  return totalUnreadCount;
}