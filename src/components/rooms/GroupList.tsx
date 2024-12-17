import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { GroupCard } from "./GroupCard";

interface GroupListProps {
  groups: Array<{
    id: string;
    name: string;
    members: number;
    image: string;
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

export function GroupList({ groups, onGroupClick, messageCount }: GroupListProps) {
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [onlineUsers, setOnlineUsers] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchMessageCounts = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('group_id, id')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching message counts:', error);
        return;
      }

      const counts: Record<string, number> = {};
      data.forEach(message => {
        counts[message.group_id] = (counts[message.group_id] || 0) + 1;
      });
      setMessageCounts(counts);
    };

    fetchMessageCounts();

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

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onGroupClick(group.id)}
          className="relative overflow-hidden rounded-xl bg-gray-900/50 cursor-pointer transition-all hover:bg-gray-800/50"
        >
          <GroupCard
            name={group.name}
            onlineUsers={onlineUsers[group.id] || 0}
            messageCount={messageCounts[group.id] || 0}
            imageUrl={group.image}
          />
        </div>
      ))}
    </div>
  );
}