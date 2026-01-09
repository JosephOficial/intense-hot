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

// Chave para armazenar membros das salas no storage
const ROOM_MEMBERS_KEY = 'room_members_registry';

interface RoomMembersRegistry {
  [roomId: string]: {
    [oderId: string]: {
      oderId: string;
      joinedAt: string;
    }
  }
}

export function GroupList({
  groups,
  onGroupClick
}: GroupListProps) {
  const user = useUser();
  const [messageCounts, setMessageCounts] = useState<Record<string, number>>({});
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [joiningRoom, setJoiningRoom] = useState<string | null>(null);
  const [joinedRooms, setJoinedRooms] = useState<Set<string>>(new Set());

  // Função para obter o registro de membros
  const getMembersRegistry = (): RoomMembersRegistry => {
    try {
      const stored = localStorage.getItem(ROOM_MEMBERS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  // Função para salvar o registro de membros
  const saveMembersRegistry = (registry: RoomMembersRegistry) => {
    localStorage.setItem(ROOM_MEMBERS_KEY, JSON.stringify(registry));
    // Disparar evento para a mesma aba
    window.dispatchEvent(new StorageEvent('storage', {
      key: ROOM_MEMBERS_KEY,
      newValue: JSON.stringify(registry)
    }));
  };

  // Verificar em quais salas o usuário está
  const checkJoinedRooms = useCallback(() => {
    if (!user) return;
    
    const registry = getMembersRegistry();
    const joined = new Set<string>();
    
    groups.forEach(group => {
      if (registry[group.id] && registry[group.id][user.id]) {
        joined.add(group.id);
      }
    });
    
    setJoinedRooms(joined);
  }, [user, groups]);

  // Atualizar contagens de membros
  const updateMemberCounts = useCallback(() => {
    const registry = getMembersRegistry();
    const counts: Record<string, number> = {};
    
    groups.forEach(group => {
      const roomMembers = registry[group.id] || {};
      counts[group.id] = Object.keys(roomMembers).length;
    });
    
    setMemberCounts(counts);
  }, [groups]);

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

  // Atualizar contagens de membros e verificar salas
  useEffect(() => {
    updateMemberCounts();
    checkJoinedRooms();

    // Listener para mudanças no localStorage (outras abas)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === ROOM_MEMBERS_KEY) {
        updateMemberCounts();
        checkJoinedRooms();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Atualizar periodicamente
    const interval = setInterval(() => {
      updateMemberCounts();
      checkJoinedRooms();
    }, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [updateMemberCounts, checkJoinedRooms]);

  const handleEnterRoom = async (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();
    
    if (!user) return;
    
    setJoiningRoom(groupId);
    
    try {
      // Adicionar usuário ao registro de membros
      const registry = getMembersRegistry();
      
      if (!registry[groupId]) {
        registry[groupId] = {};
      }
      
      registry[groupId][user.id] = {
        oderId: user.id,
        joinedAt: new Date().toISOString()
      };
      
      saveMembersRegistry(registry);
      
      // CORREÇÃO: Atualizar estado DIRETAMENTE e IMEDIATAMENTE
      setJoinedRooms(prev => new Set([...prev, groupId]));
      
      updateMemberCounts();

      // Navegar para a sala
      onGroupClick(groupId);
    } catch (error) {
      console.error('Error joining room:', error);
    } finally {
      setJoiningRoom(null);
    }
  };

  // Handler para clicar na sala (só entra se já é membro)
  const handleRoomClick = (groupId: string) => {
    if (joinedRooms.has(groupId)) {
      onGroupClick(groupId);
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

  const isUserInRoom = (groupId: string) => joinedRooms.has(groupId);

  return (
    <div className="space-y-4">
      {groups.map(group => {
        const isMember = isUserInRoom(group.id);
        
        return (
          <div 
            key={group.id} 
            onClick={() => handleRoomClick(group.id)}
            className={`relative overflow-hidden rounded-xl bg-gray-900/50 transition-all hover:bg-gray-800/50 ${
              isMember ? 'cursor-pointer' : 'cursor-default'
            }`}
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

                {/* Botão Entrar - só aparece se usuário NÃO está na sala */}
                {!isMember && (
                  <div className="flex justify-center">
                    <Button
                      size="sm"
                      onClick={(e) => handleEnterRoom(e, group.id)}
                      disabled={joiningRoom === group.id}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white border border-white/30 gap-2 px-6"
                    >
                      <LogIn className="h-4 w-4" />
                      {joiningRoom === group.id ? "Entrando..." : "Entrar"}
                    </Button>
                  </div>
                )}

                {/* Indicador de membro quando já está na sala */}
                {isMember && (
                  <div className="flex justify-center">
                    <div className="flex items-center gap-2 text-sm text-emerald-400">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Você está nesta sala</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
