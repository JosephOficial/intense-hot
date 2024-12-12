import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

export function usePresence(groupId: string) {
  const presenceChannel = useRef<RealtimeChannel>();
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    presenceChannel.current = supabase.channel(`room_${groupId}`)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.current?.track({
            user_id: (await supabase.auth.getUser()).data.user?.id,
            online_at: new Date().toISOString(),
            isTyping: false,
            isRecording: false
          });
        }
      });

    return () => {
      presenceChannel.current?.unsubscribe();
    };
  }, [groupId]);

  const updateTypingStatus = async (isTyping: boolean) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await presenceChannel.current?.track({
      user_id: user.id,
      online_at: new Date().toISOString(),
      isTyping,
      isRecording: false
    });
  };

  return {
    onlineUsers,
    updateTypingStatus
  };
}