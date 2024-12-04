import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

export function usePresence(groupId: string) {
  const presenceChannel = useRef<RealtimeChannel>();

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
    await presenceChannel.current?.track({
      user_id: (await supabase.auth.getUser()).data.user?.id,
      online_at: new Date().toISOString(),
      isTyping,
      isRecording: false
    });
  };

  const updateRecordingStatus = async (isRecording: boolean) => {
    await presenceChannel.current?.track({
      user_id: (await supabase.auth.getUser()).data.user?.id,
      online_at: new Date().toISOString(),
      isTyping: false,
      isRecording
    });
  };

  return {
    updateTypingStatus,
    updateRecordingStatus
  };
}