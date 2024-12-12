import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
  onlineCount: number;
}

export function usePresenceChannel(groupId: string) {
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false,
    onlineCount: 0
  });

  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat();
        
        const activeUser = presences.find((presence: any) => 
          presence.isTyping || presence.isRecording
        );

        setUserStatus({
          isTyping: activeUser?.isTyping || false,
          isRecording: activeUser?.isRecording || false,
          onlineCount: presences.length
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId]);

  return { userStatus };
}