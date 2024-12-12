import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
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
    isRecording: false
  });
  const [onlineProfiles, setOnlineProfiles] = useState<Array<{
    id: string;
    avatar_url?: string | null;
    full_name: string;
  }>>([]);

  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`);

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];
        
        const activeUser = presences.find((presence) => 
          presence.isTyping || presence.isRecording
        );

        if (activeUser) {
          setUserStatus({
            isTyping: activeUser.isTyping || false,
            isRecording: activeUser.isRecording || false
          });
        } else {
          setUserStatus({
            isTyping: false,
            isRecording: false
          });
        }

        // Update online profiles
        const profiles = presences
          .filter(presence => presence.profile)
          .map(presence => presence.profile!)
          .filter((profile, index, self) => 
            index === self.findIndex((p) => p.id === profile.id)
          );
        
        setOnlineProfiles(profiles);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [groupId]);

  return { userStatus, onlineProfiles };
}