import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useGroupMessageCounts() {
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    // Initial fetch of message counts per group
    const fetchMessageCounts = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('group_id')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching message counts:', error);
        return;
      }

      // Count messages per group
      const counts: Record<string, number> = {};
      data.forEach(message => {
        counts[message.group_id] = (counts[message.group_id] || 0) + 1;
      });
      setMessageCounts(counts);
    };

    fetchMessageCounts();

    // Subscribe to new messages
    const channel = supabase
      .channel('group_message_counts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setMessageCounts(prev => ({
              ...prev,
              [payload.new.group_id]: (prev[payload.new.group_id] || 0) + 1
            }));
          } else if (payload.eventType === 'DELETE') {
            setMessageCounts(prev => ({
              ...prev,
              [payload.old.group_id]: Math.max(0, (prev[payload.old.group_id] || 1) - 1)
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return messageCounts;
}