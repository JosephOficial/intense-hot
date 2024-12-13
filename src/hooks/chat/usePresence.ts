import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";

export function usePresence(channelName: string) {
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const user = useUser();

  useEffect(() => {
    const presenceChannel = supabase.channel(channelName)
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const online = new Set(Object.keys(state));
        setOnlineUsers(online);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && user) {
          await presenceChannel.track({ user_id: user.id });
        }
      });

    return () => {
      supabase.removeChannel(presenceChannel);
    };
  }, [channelName, user]);

  return { onlineUsers };
}