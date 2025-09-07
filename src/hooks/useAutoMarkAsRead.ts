import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';

export function useAutoMarkAsRead(otherUserId: string | undefined) {
  const user = useUser();

  useEffect(() => {
    if (!user?.id || !otherUserId) return;

    const markAsRead = async () => {
      try {
        await supabase
          .from('direct_messages')
          .update({ read_at: new Date().toISOString() })
          .eq('sender_id', otherUserId)
          .eq('receiver_id', user.id)
          .is('read_at', null);
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    };

    // Mark as read when component mounts
    markAsRead();

    // Set up a timer to mark as read periodically while user is viewing
    const interval = setInterval(markAsRead, 2000);

    return () => {
      clearInterval(interval);
    };
  }, [user?.id, otherUserId]);
}