import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface GroupListProps {
  groups: Array<{
    id: string;
    name: string;
    members: number;
    image: string;
    isHot?: boolean;
    description?: string;
  }>;
  messageCount: number;
  onGroupClick: (groupId: string) => void;
}

interface PresenceState {
  presence_ref: string;
  user_id: string;
  online_at: string;
}

export function GroupList({ groups, onGroupClick }: GroupListProps) {
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [onlineUsers, setOnlineUsers] = useState<Record<string, number>>({});

  useEffect(() => {
    // Initial fetch of message counts per group
    const fetchMessageCounts = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('group_id, id')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching message counts:', error);
        return;
      }

      // Count messages per group
      const counts: Record<string, number> = {};
      data.forEach(message => {
        counts[message.group_id] = (counts[message.group_id] || 0) + 1;
      });
      setMessageCounts(counts);
    };

    fetchMessageCounts();

    // Subscribe to new messages
    const channel = supabase
      .channel('group_message_counts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setMessageCounts(prev => ({
              ...prev,
              [payload.new.group_id]: (prev[payload.new.group_id] || 0) + 1
            }));
          } else if (payload.eventType === 'DELETE') {
            setMessageCounts(prev => ({
              ...prev,
              [payload.old.group_id]: Math.max(0, (prev[payload.old.group_id] || 1) - 1)
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Subscribe to presence for each group
  useEffect(() => {
    const channels = groups.map(group => {
      const channel = supabase.channel(`room_${group.id}`)
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState();
          const presences = Object.values(state).flat() as PresenceState[];
          setOnlineUsers(prev => ({
            ...prev,
            [group.id]: presences.length
          }));
        })
        .subscribe();

      return channel;
    });

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [groups]);

  const getGroupImage = (groupName: string) => {
    const name = groupName.toLowerCase();
    if (name.includes('anime') || name.includes('k-drama') || name.includes('dorama')) {
      return "https://images.unsplash.com/photo-1612531822963-2f5cc87295c1?auto=format&fit=crop&q=80";
    }
    if (name.includes('cabaré')) {
      return "https://images.unsplash.com/photo-1517263904808-5dc91e3e7044?auto=format&fit=crop&q=80";
    }
    if (name.includes('meditar')) {
      return "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80";
    }
    if (name.includes('amizade') || name.includes('são paulo')) {
      return "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80";
    }
    return "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80";
  };

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onGroupClick(group.id)}
          className="relative overflow-hidden rounded-xl bg-gray-900/50 cursor-pointer transition-all hover:bg-gray-800/50"
        >
          <div className="relative h-[120px] w-full">
            <div className="absolute inset-0">
              <img
                src={getGroupImage(group.name)}
                alt={group.name}
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/80" />
            </div>
            
            <div className="relative z-10 h-full p-4 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    {group.name}
                  </h3>
                  {group.isHot && (
                    <Badge 
                      variant="secondary" 
                      className="bg-yellow-500 text-dark font-semibold flex items-center gap-1 px-2"
                    >
                      <Crown className="h-3 w-3" />
                      PREMIUM
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-1">
                  <p className="text-sm text-gray-300">
                    {onlineUsers[group.id] || 0} participantes online
                  </p>
                  <p className="text-sm text-gray-300">
                    {messageCounts[group.id] || 0} mensagens
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}