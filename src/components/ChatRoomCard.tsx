import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { OptimizedImage } from "@/components/optimized/OptimizedImage";
import { OptimizedAvatar } from "@/components/optimized/OptimizedAvatar";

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
  user_id?: string;
  online_at?: string;
  joined_at?: string;
  avatar_url?: string;
  full_name?: string;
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

  useEffect(() => {
    if (!roomId) return;

    // IMPORTANT: this must match the channel used when tracking presence
    // in GroupList/ChatRoom when a user enters a room.
    const channel = supabase.channel(`presence_room_${roomId}`, {
      config: { presence: { key: 'anonymous' } }
    });
    
    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];

        // Order by joined_at/online_at desc and keep last 7
        const sorted = [...presences]
          .filter(p => p.user_id) // Only users with valid user_id
          .sort((a, b) => {
            const aT = new Date(a.joined_at || a.online_at || 0).getTime();
            const bT = new Date(b.joined_at || b.online_at || 0).getTime();
            return bT - aT;
          })
          .slice(0, 7);

        setActiveUsers(sorted);
        setOnlineUsers(presences.filter(p => p.user_id).length);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  return (
    <div className="relative overflow-hidden rounded-xl p-4">
      <div className="absolute inset-0 z-0">
        <OptimizedImage 
          src={image} 
          alt={name} 
          className="h-full w-full object-cover opacity-50"
          width={400}
          height={200}
          quality={75}
        />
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
          {activeUsers.map((presence) => {
            const avatar = presence.avatar_url || presence.profile_data?.avatar_url;
            const fullName = presence.full_name || presence.profile_data?.full_name || 'User';

            return (
              <OptimizedAvatar
                key={presence.presence_ref}
                src={avatar}
                alt={fullName}
                fallback={fullName?.[0] || 'U'}
                className="border-2 border-dark h-8 w-8"
                size={32}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}