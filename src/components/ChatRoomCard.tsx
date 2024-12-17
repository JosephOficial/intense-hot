import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { TutorialVideoModal } from "./tutorial/TutorialVideoModal";

interface ChatRoomCardProps {
  name: string;
  description: string;
  image: string;
  activeUsers: number;
  isPremium?: boolean;
  members: Array<{ avatar: string }>;
  newMessages: number;
  roomId: string;
  isSelected?: boolean;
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
  roomId,
  isSelected = false
}: ChatRoomCardProps) {
  const [onlineUsers, setOnlineUsers] = useState<number>(0);
  const [activeUsers, setActiveUsers] = useState<PresenceState[]>([]);
  const [showTutorial, setShowTutorial] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isSelected) {
      setActiveUsers([]);
      setOnlineUsers(0);
      return;
    }

    const channel = supabase.channel(`room:${roomId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];
        setActiveUsers(presences);
        setOnlineUsers(presences.length);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: profile, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('user_id', user.id)
              .maybeSingle();

            if (error) {
              console.error('Error fetching profile:', error);
              toast({
                title: "Error",
                description: "Failed to fetch profile data",
                variant: "destructive",
              });
              return;
            }

            if (!profile) {
              console.warn('No profile found for user');
              return;
            }

            await channel.track({
              user_id: user.id,
              profile_data: profile,
              online_at: new Date().toISOString()
            });
          } catch (error) {
            console.error('Error in subscription:', error);
            toast({
              title: "Error",
              description: "Failed to update presence",
              variant: "destructive",
            });
          }
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, isSelected, toast]);

  const handleCardClick = () => {
    const tutorialWatched = localStorage.getItem("tutorialVideoWatched");
    if (!tutorialWatched) {
      setShowTutorial(true);
    }
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-xl p-4" onClick={handleCardClick}>
        <div className="absolute inset-0 z-0">
          <img src={image} alt={name} className="h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/30" />
        </div>
        
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white">{name}</h3>
              <p className="text-sm text-gray-300">
                {isSelected 
                  ? `${onlineUsers} perfis online` 
                  : "Clique para ver perfis online"}
              </p>
            </div>
            {isPremium && (
              <Badge variant="secondary" className="bg-primary text-white">
                Premium
              </Badge>
            )}
          </div>

          {isSelected && (
            <div className="flex -space-x-2">
              {activeUsers.map((presence) => (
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
              {activeUsers.length === 0 && members.slice(0, 6).map((member, index) => (
                <Avatar key={index} className="border-2 border-dark h-8 w-8">
                  <AvatarImage src={member.avatar} alt="member" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              ))}
              {activeUsers.length === 0 && members.length > 6 && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dark bg-dark-lighter text-sm text-white">
                  +{members.length - 6}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <TutorialVideoModal 
        open={showTutorial} 
        onOpenChange={setShowTutorial}
      />
    </>
  );
}