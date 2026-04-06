import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { Lock, LogIn, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUserProfile } from "@/contexts/UserProfileContext";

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

interface RoomVisitor {
  user_id: string;
  avatar_url: string | null;
  full_name: string | null;
  last_seen_at: string;
}

export function GroupList({
  roomId,
  groups,
  onGroupClick
}: GroupListProps) {
  const user = useUser();
  const { profile } = useUserProfile();
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [joiningRoom, setJoiningRoom] = useState<string | null>(null);
  const [visitorsPerRoom, setVisitorsPerRoom] = useState<Record<string, RoomVisitor[]>>({});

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

  // Chave estável baseada apenas nos IDs dos grupos
  const groupIdsKey = useMemo(() => groups.map(g => g.id).join('|'), [groups]);

  // Buscar visitantes da tabela room_visitors (persistido) + real-time
  useEffect(() => {
    const fetchVisitors = async () => {
      const groupIds = groups.map(g => g.id);
      
      const { data, error } = await supabase
        .from("room_visitors")
        .select("group_id, user_id, avatar_url, full_name, last_seen_at")
        .in("group_id", groupIds)
        .order("last_seen_at", { ascending: false });
      
      if (error) {
        console.error("[GroupList] Error fetching visitors:", error);
        return;
      }

      // Agrupar por group_id e pegar os últimos 7 de cada
      const grouped: Record<string, RoomVisitor[]> = {};
      data.forEach(visitor => {
        if (!grouped[visitor.group_id]) {
          grouped[visitor.group_id] = [];
        }
        if (grouped[visitor.group_id].length < 7) {
          grouped[visitor.group_id].push(visitor);
        }
      });
      
      setVisitorsPerRoom(grouped);
    };

    fetchVisitors();

    // Real-time subscription para room_visitors
    const channel = supabase.channel("room_visitors_realtime")
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "room_visitors"
      }, () => {
        // Refetch quando houver mudanças
        fetchVisitors();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupIdsKey, groups]);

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
      // Contar usuários da tabela room_visitors OU do registry local
      const visitorsCount = visitorsPerRoom[g.id]?.length || 0;
      const registryCount = Object.keys(membersRegistry[g.id] || {}).length;
      counts[g.id] = Math.max(visitorsCount, registryCount);
    }
    return counts;
  }, [groups, membersRegistry, visitorsPerRoom]);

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

  const handleEnterRoom = (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();
    if (!user || !profile) return;
    setJoiningRoom(groupId);
    
    // Salvar no registry local imediatamente
    const registry = getMembersRegistry();
    if (!registry[groupId]) {
      registry[groupId] = {};
    }
    registry[groupId][user.id] = {
      visitorId: user.id,
      joinedAt: new Date().toISOString(),
      avatarUrl: profile.avatar_url || undefined,
      fullName: profile.full_name || undefined
    };
    saveMembersRegistry(registry);

    // Navegar IMEDIATAMENTE (ChatRoom fará o upsert em room_visitors)
    onGroupClick(groupId);
    setJoiningRoom(null);
  };

  // Handler para clicar na sala (só entra se já é membro) - navegação imediata
  const handleRoomClick = (groupId: string) => {
    if (!isMemberOfGroup(groupId) || !user) return;
    // Navegar imediatamente - ChatRoom cuidará do tracking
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
        const visitors = visitorsPerRoom[group.id] || [];
        const isPremium = group.isHot;
        const isLocked = isPremium && !isMember;
        const msgCount = messageCounts[group.id] || 0;
        
        return (
          <div
            key={group.id}
            onClick={() => handleRoomClick(group.id)}
            className={`relative overflow-hidden rounded-xl bg-gray-900/50 transition-all hover:bg-gray-800/50 ${isMember ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <div className="relative w-full max-w-4xl mx-auto">
              {/* Room image header */}
              <div className="relative h-[140px]">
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
                      {isPremium && (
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
                        {msgCount} mensagens
                      </p>
                    </div>
                  </div>

                  {/* Bottom: avatars left, button right */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center -space-x-4 min-h-[48px]">
                      {visitors.length > 0 ? (
                        visitors.map((visitor, index) => (
                          <Avatar
                            key={visitor.user_id}
                            className="h-12 w-12 border-2 border-background"
                            style={{ zIndex: 7 - index }}
                          >
                            <AvatarImage src={visitor.avatar_url || undefined} alt={visitor.full_name || 'User'} />
                            <AvatarFallback className="text-sm bg-muted">
                              {visitor.full_name?.slice(0, 2).toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        ))
                      ) : null}
                    </div>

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

              {/* Acrylic blurred preview for locked/premium rooms */}
              {isLocked && (
                <div className="relative">
                  {/* Small warning banner at top */}
                  <div className="bg-amber-500/20 backdrop-blur-sm px-3 py-1.5 flex items-center gap-2 border-b border-amber-500/30">
                    <Lock className="h-3 w-3 text-amber-400" />
                    <span className="text-[11px] text-amber-300 font-medium">
                      Sala Premium — Assine para participar
                    </span>
                  </div>
                  
                  {/* Blurred fake messages preview */}
                  <div className="relative overflow-hidden" style={{ height: '120px' }}>
                    <div className="absolute inset-0 backdrop-blur-xl bg-black/40" style={{ zIndex: 2 }} />
                    <div className="p-3 space-y-2" style={{ filter: 'blur(3px)' }}>
                      <div className="flex items-start gap-2">
                        <div className="w-7 h-7 rounded-full bg-gray-600 flex-shrink-0" />
                        <div className="bg-gray-700/60 rounded-lg px-3 py-1.5 max-w-[70%]">
                          <p className="text-xs text-gray-400">Alguém mandou uma mensagem aqui...</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 justify-end">
                        <div className="bg-primary/30 rounded-lg px-3 py-1.5 max-w-[70%]">
                          <p className="text-xs text-gray-400">Resposta de outro membro do grupo</p>
                        </div>
                        <div className="w-7 h-7 rounded-full bg-gray-500 flex-shrink-0" />
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-7 h-7 rounded-full bg-gray-600 flex-shrink-0" />
                        <div className="bg-gray-700/60 rounded-lg px-3 py-1.5 max-w-[60%]">
                          <p className="text-xs text-gray-400">Mais conversas rolando agora...</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}