import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { LogIn, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RealtimeChannel } from "@supabase/supabase-js";

interface GroupListProps {
  roomId: string;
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

// Chave para armazenar membros das salas no storage
const ROOM_MEMBERS_KEY = "room_members_registry";

interface RoomMemberData {
  visitorId: string;
  joinedAt: string;
  avatarUrl?: string;
  fullName?: string;
}

interface RoomMembersRegistry {
  [roomId: string]: {
    [userId: string]: RoomMemberData;
  };
}

interface OnlineUserInRoom {
  userId: string;
  avatarUrl?: string;
  fullName?: string;
  joinedAt: string;
}

export function GroupList({
  roomId,
  groups,
  onGroupClick
}: GroupListProps) {
  const user = useUser();
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [joiningRoom, setJoiningRoom] = useState<string | null>(null);
  const [onlineUsersPerRoom, setOnlineUsersPerRoom] = useState<Record<string, OnlineUserInRoom[]>>({});
  const presenceChannelsRef = useRef<Map<string, RealtimeChannel>>(new Map());

  // Função para obter o registro de membros
  const getMembersRegistry = (): RoomMembersRegistry => {
    try {
      const stored = localStorage.getItem(ROOM_MEMBERS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };
  const [membersRegistry, setMembersRegistry] = useState<RoomMembersRegistry>(() => getMembersRegistry());

  // Função para salvar o registro de membros
  const saveMembersRegistry = (registry: RoomMembersRegistry) => {
    localStorage.setItem(ROOM_MEMBERS_KEY, JSON.stringify(registry));
    setMembersRegistry(registry);
  };

  // Configurar Presence em tempo real para cada sala
  useEffect(() => {
    const channels = presenceChannelsRef.current;
    
    // Limpar canais anteriores antes de criar novos
    channels.forEach(channel => {
      supabase.removeChannel(channel);
    });
    channels.clear();
    
    groups.forEach(group => {
      const channel = supabase.channel(`presence_room_${group.id}`, {
        config: { presence: { key: user?.id || 'anonymous' } }
      });
      
      channel
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState();
          const usersInRoom: OnlineUserInRoom[] = [];
          
          Object.values(state).forEach((presences: any[]) => {
            presences.forEach((presence: any) => {
              if (presence.user_id) {
                usersInRoom.push({
                  userId: presence.user_id,
                  avatarUrl: presence.avatar_url,
                  fullName: presence.full_name || 'User',
                  joinedAt: presence.joined_at || new Date().toISOString()
                });
              }
            });
          });
          
          // Ordenar por joinedAt (mais recentes primeiro) e pegar os últimos 7
          const sorted = usersInRoom
            .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
            .slice(0, 7);
          
          setOnlineUsersPerRoom(prev => ({
            ...prev,
            [group.id]: sorted
          }));
        })
        .subscribe();
      
      channels.set(group.id, channel);
    });
    
    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
      channels.clear();
    };
  }, [groups, user?.id]);

  // Sincronizar mudanças do localStorage (outras abas/janelas)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key !== ROOM_MEMBERS_KEY) return;
      try {
        const parsed = e.newValue ? JSON.parse(e.newValue) as RoomMembersRegistry : {};
        setMembersRegistry(parsed);
      } catch {
        // ignore
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const isMemberOfGroup = useCallback((groupId: string) => {
    if (!user) return false;
    return !!membersRegistry[groupId]?.[user.id];
  }, [membersRegistry, user]);

  const membersCountByGroup = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of groups) {
      // Contar usuários online via presence OU do registry local
      const onlineCount = onlineUsersPerRoom[g.id]?.length || 0;
      const registryCount = Object.keys(membersRegistry[g.id] || {}).length;
      counts[g.id] = Math.max(onlineCount, registryCount);
    }
    return counts;
  }, [groups, membersRegistry, onlineUsersPerRoom]);

  // Fetch message counts com real-time
  useEffect(() => {
    const fetchMessageCounts = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("group_id, id")
        .order("created_at", { ascending: false });
      
      if (error) {
        console.error("Error fetching message counts:", error);
        return;
      }
      const counts: Record<string, number> = {};
      data.forEach(message => {
        counts[message.group_id] = (counts[message.group_id] || 0) + 1;
      });
      setMessageCounts(counts);
    };
    
    fetchMessageCounts();
    
    const channel = supabase.channel("group_message_counts_realtime").on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "messages"
    }, payload => {
      if (payload.eventType === "INSERT") {
        setMessageCounts(prev => ({
          ...prev,
          [payload.new.group_id]: (prev[payload.new.group_id] || 0) + 1
        }));
      } else if (payload.eventType === "DELETE") {
        setMessageCounts(prev => ({
          ...prev,
          [payload.old.group_id]: Math.max(0, (prev[payload.old.group_id] || 1) - 1)
        }));
      }
    }).subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleEnterRoom = async (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();
    if (!user) return;
    setJoiningRoom(groupId);
    
    try {
      // Buscar dados do perfil do usuário
      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url, full_name")
        .eq("user_id", user.id)
        .single();

      const registry = getMembersRegistry();
      if (!registry[groupId]) {
        registry[groupId] = {};
      }
      registry[groupId][user.id] = {
        visitorId: user.id,
        joinedAt: new Date().toISOString(),
        avatarUrl: profile?.avatar_url || undefined,
        fullName: profile?.full_name || undefined
      };
      saveMembersRegistry(registry);

      // Trackear presença em tempo real (para capa da SALA / ChatRoomCard)
      const roomPresenceChannel = supabase.channel(`presence_room_${roomId}`, {
        config: { presence: { key: user.id } }
      });

      roomPresenceChannel.subscribe(async (status) => {
        if (status !== 'SUBSCRIBED') return;
        await roomPresenceChannel.track({
          user_id: user.id,
          room_id: roomId,
          avatar_url: profile?.avatar_url,
          full_name: profile?.full_name,
          joined_at: new Date().toISOString()
        });
      });

      // Trackear presença em tempo real (para lista de GRUPOS)
      const channel = presenceChannelsRef.current.get(groupId);
      if (channel) {
        await channel.track({
          user_id: user.id,
          room_id: groupId,
          avatar_url: profile?.avatar_url,
          full_name: profile?.full_name,
          joined_at: new Date().toISOString()
        });
      }

      // Navegar para a sala
      onGroupClick(groupId);
    } catch (error) {
      console.error("Error joining room:", error);
    } finally {
      setJoiningRoom(null);
    }
  };

  // Handler para clicar na sala (só entra se já é membro)
  const handleRoomClick = async (groupId: string) => {
    if (!isMemberOfGroup(groupId) || !user) return;
    
    // Buscar perfil e trackear presença ANTES de navegar
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url, full_name")
        .eq("user_id", user.id)
        .single();

      // Trackear presença no canal do grupo
      const channel = presenceChannelsRef.current.get(groupId);
      if (channel) {
        await channel.track({
          user_id: user.id,
          room_id: groupId,
          avatar_url: profile?.avatar_url,
          full_name: profile?.full_name,
          joined_at: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error("Error tracking presence:", error);
    }
    
    onGroupClick(groupId);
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

  const isUserInRoom = (groupId: string) => isMemberOfGroup(groupId);

  return (
    <div className="space-y-4">
      {groups.map(group => {
        const isMember = isUserInRoom(group.id);
        const onlineMembers = onlineUsersPerRoom[group.id] || [];
        
        return (
          <div
            key={group.id}
            onClick={() => handleRoomClick(group.id)}
            className={`relative overflow-hidden rounded-xl bg-gray-900/50 transition-all hover:bg-gray-800/50 ${isMember ? 'cursor-pointer' : 'cursor-default'}`}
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
                      <span>{membersCountByGroup[group.id] || 0} na sala</span>
                    </div>
                    <p className="text-sm text-gray-300">
                      {messageCounts[group.id] || 0} mensagens
                    </p>
                  </div>
                </div>

                {/* Área inferior: avatares à esquerda, botão à direita */}
                <div className="flex items-center justify-between">
                  {/* Avatares dos últimos 7 usuários online */}
                  <div className="flex items-center -space-x-2 min-h-[28px]">
                    {onlineMembers.length > 0 ? (
                      onlineMembers.map((member, index) => (
                        <Avatar
                          key={member.userId}
                          className="h-7 w-7 border-2 border-background ring-2 ring-emerald-500"
                          style={{ zIndex: 7 - index }}
                        >
                          <AvatarImage src={member.avatarUrl || undefined} alt={member.fullName} />
                          <AvatarFallback className="text-[10px] bg-muted">
                            {member.fullName?.slice(0, 2).toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      ))
                    ) : null}
                  </div>

                  {/* Botão Entrar - menor e mais fino */}
                  {!isMember && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={e => handleEnterRoom(e, group.id)}
                      disabled={joiningRoom === group.id}
                      className="h-7 px-3 text-xs bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white border border-white/20 gap-1.5 rounded"
                    >
                      <LogIn className="h-3 w-3" />
                      {joiningRoom === group.id ? "..." : "ENTRAR"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}