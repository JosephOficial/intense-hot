import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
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

  useEffect(() => {
    const channel = supabase.channel(`room:${roomId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const userCount = Object.keys(state).length;
        setOnlineUsers(userCount);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user_id: crypto.randomUUID() });
        }
      });

    return () => {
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
          {members.slice(0, 6).map((member, index) => (
            <Avatar key={index} className="border-2 border-dark h-8 w-8">
              <img src={member.avatar} alt="member" className="object-cover" />
            </Avatar>
          ))}
          {members.length > 6 && (
            <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dark bg-dark-lighter text-sm text-white">
              +{members.length - 6}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}