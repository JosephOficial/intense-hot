import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
  onlineCount: number;
}

interface PresenceState {
  presence_ref: string;
  user_id: string;
  online_at: string;
  isTyping: boolean;
  isRecording: boolean;
  profile?: {
    id: string;
    avatar_url?: string | null;
    full_name: string;
  };
}

export function usePresenceChannel(groupId: string) {
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false,
    onlineCount: 0
  });

  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`);

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];
        
        const activeUser = presences.find((presence) => 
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