import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useMessageCounts() {
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    // Initial fetch of message counts
    const fetchMessageCounts = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('room_id, group_id')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching message counts:', error);
        return;
      }

      // Count messages per room
      const counts: Record<string, number> = {};
      data.forEach(message => {
        counts[message.room_id] = (counts[message.room_id] || 0) + 1;
      });
      setMessageCounts(counts);
    };

    fetchMessageCounts();

    // Subscribe to new messages
    const channel = supabase
      .channel('message_counts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          setMessageCounts(prev => ({
            ...prev,
            [payload.new.room_id]: (prev[payload.new.room_id] || 0) + 1
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return messageCounts;
}