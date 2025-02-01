import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";

interface ChatRoomCardProps {
  name: string;
  description: string;
  image: string;
  activeUsers: number;
  isPremium?: boolean;
  members: Array<{ avatar: string }>;
  newMessages: number;
  roomId: string;
}

interface PresenceState {
  presence_ref: string;
  user_id: string;
  online_at: string;
  profile_data?: {
    avatar_url?: string;
    full_name?: string;
  };
}

export function ChatRoomCard({ 
  name, 
  description, 
  image, 
  isPremium,
  members,
  newMessages,
  roomId
}: ChatRoomCardProps) {
  const [onlineUsers, setOnlineUsers] = useState<number>(0);
  const [activeUsers, setActiveUsers] = useState<PresenceState[]>([]);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);

  useEffect(() => {
    const channel = supabase.channel(`room:${roomId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];
        
        // Only update active users if this is the current room
        if (currentRoom === roomId) {
          setActiveUsers(presences);
          setOnlineUsers(presences.length);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();

          // Set current room when user enters
          setCurrentRoom(roomId);

          await channel.track({
            user_id: user.id,
            profile_data: profile,
            online_at: new Date().toISOString(),
            room_id: roomId
          });
        }
      });

    return () => {
      // Clear current room when component unmounts
      setCurrentRoom(null);
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  return (
    <div className="relative overflow-hidden rounded-xl p-4">
      <div className="absolute inset-0 z-0">
        <img src={image} alt={name} className="h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/30" />
      </div>
      
      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">{name}</h3>
            <p className="text-sm text-gray-300">{onlineUsers} perfis online</p>
          </div>
          {isPremium && (
            <Badge variant="secondary" className="bg-primary text-white">
              Premium
            </Badge>
          )}
        </div>

        <div className="flex -space-x-2">
          {currentRoom === roomId && activeUsers.map((presence) => (
            <Avatar key={presence.presence_ref} className="border-2 border-dark h-8 w-8">
              <AvatarImage 
                src={presence.profile_data?.avatar_url || '/placeholder.svg'} 
                alt={presence.profile_data?.full_name || 'User'} 
              />
              <AvatarFallback>
                {presence.profile_data?.full_name?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
          ))}
          {(currentRoom !== roomId || activeUsers.length === 0) && members.slice(0, 6).map((member, index) => (
            <Avatar key={index} className="border-2 border-dark h-8 w-8">
              <AvatarImage src={member.avatar} alt="member" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
          ))}
          {(currentRoom !== roomId || activeUsers.length === 0) && members.length > 6 && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dark bg-dark-lighter text-sm text-white">
              +{members.length - 6}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}