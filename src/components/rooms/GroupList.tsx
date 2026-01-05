import { useEffect, useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { LogIn, Users } from "lucide-react";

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

export function GroupList({
  groups,
  onGroupClick
}: GroupListProps) {
  const user = useUser();
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [joiningRoom, setJoiningRoom] = useState<string | null>(null);

  // Fetch message counts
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

    const channel = supabase.channel('group_message_counts')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'messages'
      }, payload => {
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
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Fetch member counts for all groups
  const fetchMemberCounts = useCallback(async () => {
    const groupIds = groups.map(g => g.id);
    
    // Count members for each room
    const counts: Record<string, number> = {};
    
    for (const groupId of groupIds) {
      const { count, error } = await supabase
        .from('room_members')
        .select('*', { count: 'exact', head: true })
        .eq('room_id', groupId);
      
      if (!error && count !== null) {
        counts[groupId] = count;
      }
    }
    
    setMemberCounts(counts);
  }, [groups]);

  useEffect(() => {
    fetchMemberCounts();

    // Subscribe to room_members changes
    const channel = supabase.channel('room_members_count')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_members'
      }, () => {
        fetchMemberCounts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMemberCounts]);

  const handleEnterRoom = async (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();
    
    if (!user) return;
    
    setJoiningRoom(groupId);
    
    try {
      // Check if already a member
      const { data: existing } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', groupId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!existing) {
        // Add user to room_members
        await supabase
          .from('room_members')
          .insert({
            room_id: groupId,
            user_id: user.id,
            role: 'member'
          });
      }

      // Navigate to the room
      onGroupClick(groupId);
    } catch (error) {
      console.error('Error joining room:', error);
    } finally {
      setJoiningRoom(null);
    }
  };

  const getGroupImage = (groupName: string) => {
    const imageMap: Record<string, string> = {
      "VERIFICADOS ✅": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
      "HOT VIDEOS": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
      "sÓ AS MENINAS 🎉": "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80",
      "GERAL": "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80",
      "VIP Lounge ⭐": "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80",
      "Festeiros SP": "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80",
      "Baladas Top": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
      "Rolês Aleatórios": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
      "Barzinho": "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80",
      "Festas Temáticas": "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
    };
    return imageMap[groupName] || "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80";
  };

  return (
    <div className="space-y-4">
      {groups.map(group => (
        <div 
          key={group.id} 
          className="relative overflow-hidden rounded-xl bg-gray-900/50 transition-all hover:bg-gray-800/50"
        >
          <div className="relative h-[140px] w-full max-w-4xl mx-auto">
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
                    <Badge variant="secondary" className="text-dark bg-amber-400">
                      PREMIUM
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm text-gray-300">
                    <Users className="h-4 w-4" />
                    <span>{memberCounts[group.id] || 0} na sala</span>
                  </div>
                  <p className="text-sm text-gray-300">
                    {messageCounts[group.id] || 0} mensagens
                  </p>
                </div>
              </div>

              {/* Botão Entrar */}
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={(e) => handleEnterRoom(e, group.id)}
                  disabled={joiningRoom === group.id}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  {joiningRoom === group.id ? "Entrando..." : "Entrar"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
