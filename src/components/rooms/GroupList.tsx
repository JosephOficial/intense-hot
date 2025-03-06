
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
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

export function GroupList({ groups, onGroupClick }: GroupListProps) {
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});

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

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onGroupClick(group.id)}
          className="relative rounded-xl overflow-hidden cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <div className="relative h-[120px] w-full">
            {/* Background Image */}
            <img
              src={group.image}
              alt={group.name}
              className="w-full h-full object-cover"
            />
            
            {/* Overlay with gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
            
            {/* Group name overlay - positioned on the left side */}
            <div className="absolute inset-0 flex items-center">
              <div className="p-4 text-white font-mono tracking-wider">
                <div className="flex flex-col">
                  <span className="text-2xl font-bold uppercase">VIP</span>
                  <span className="text-2xl font-bold uppercase">{group.name.split(' ')[0]}</span>
                  {group.isHot && (
                    <span className="text-sm mt-1">+18</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
