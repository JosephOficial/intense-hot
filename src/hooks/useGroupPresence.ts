import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useGroupPresence(groupId: string) {
  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          await channel.track({
            user_id: user.id,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, [groupId]);
}