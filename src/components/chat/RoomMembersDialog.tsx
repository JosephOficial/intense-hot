import { memo, useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/hooks/use-toast";

// Chave para armazenar membros das salas no storage
const ROOM_MEMBERS_KEY = 'room_members_registry';

interface RoomMembersRegistry {
  [roomId: string]: {
    [userId: string]: {
      oderId: string;
      joinedAt: string;
    }
  }
}

interface MemberProfile {
  id: string;
  user_id: string;
  username: string | null;
  full_name: string;
  avatar_url: string | null;
  is_couple: boolean | null;
  partner_avatar_url: string | null;
}

interface RoomMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roomId: string;
  roomName: string;
}

export const RoomMembersDialog = memo(function RoomMembersDialog({
  open,
  onOpenChange,
  roomId,
  roomName
}: RoomMembersDialogProps) {
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  const navigate = useNavigate();
  const user = useUser();
  const { toast } = useToast();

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
    // Disparar evento para outras tabs/componentes
    window.dispatchEvent(new StorageEvent('storage', {
      key: ROOM_MEMBERS_KEY,
      newValue: JSON.stringify(registry)
    }));
  };

  useEffect(() => {
    if (!open) return;

    const fetchMembers = async () => {
      setIsLoading(true);
      try {
        // Obter IDs dos membros do registro local
        const registry = getMembersRegistry();
        const roomMembers = registry[roomId] || {};
        const userIds = Object.keys(roomMembers);

        if (userIds.length === 0) {
          setMembers([]);
          setIsLoading(false);
          return;
        }

        // Buscar perfis dos membros
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, user_id, username, full_name, avatar_url, is_couple, partner_avatar_url')
          .in('user_id', userIds);

        if (profilesError) throw profilesError;

        setMembers(profiles || []);
      } catch (error) {
        console.error('Error fetching room members:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMembers();

    // Listener para mudanças no localStorage
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === ROOM_MEMBERS_KEY) {
        fetchMembers();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Atualizar periodicamente
    const interval = setInterval(fetchMembers, 3000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [open, roomId]);

  const handleMemberClick = (userId: string) => {
    onOpenChange(false);
    navigate(`/profile/${userId}`);
  };

  const handleLeaveRoom = () => {
    if (!user) return;
    
    setIsLeaving(true);
    
    try {
      // Remover usuário do registro de membros
      const registry = getMembersRegistry();
      
      if (registry[roomId] && registry[roomId][user.id]) {
        delete registry[roomId][user.id];
        saveMembersRegistry(registry);
      }
      
      toast({
        title: "Você saiu da sala",
        description: `Você não está mais em ${roomName}`,
      });
      
      onOpenChange(false);
      navigate('/rooms');
    } catch (error) {
      console.error('Error leaving room:', error);
      toast({
        title: "Erro",
        description: "Não foi possível sair da sala",
        variant: "destructive",
      });
    } finally {
      setIsLeaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-dark border-white/10 text-white max-w-sm flex flex-col max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <User className="h-5 w-5" />
            Membros da Sala
          </DialogTitle>
          <p className="text-sm text-gray-400">{roomName}</p>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-400">Carregando...</div>
            </div>
          ) : members.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-400">Nenhum membro na sala</div>
            </div>
          ) : (
            <div className="space-y-1">
              {members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => handleMemberClick(member.user_id)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left"
                >
                  <div className="relative">
                    <Avatar className="h-12 w-12 border-2 border-primary/30">
                      <AvatarImage 
                        src={member.avatar_url || ''} 
                        alt={member.full_name || 'Membro'}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-primary/20 text-primary">
                        {member.full_name?.charAt(0) || 'M'}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Avatar do parceiro para casais */}
                    {member.is_couple && member.partner_avatar_url && (
                      <Avatar className="h-6 w-6 absolute -bottom-1 -right-1 border-2 border-dark">
                        <AvatarImage 
                          src={member.partner_avatar_url} 
                          alt="Parceiro"
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-primary/20 text-primary text-xs">
                          P
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">
                      {member.full_name || 'Usuário'}
                    </p>
                    {member.username && (
                      <p className="text-sm text-gray-400 truncate">
                        @{member.username}
                      </p>
                    )}
                  </div>
                  
                  {/* Indicador de online */}
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
        
        <div className="pt-2 border-t border-white/10 space-y-3">
          <p className="text-sm text-gray-400 text-center">
            {members.length} {members.length === 1 ? 'membro' : 'membros'} na sala
          </p>
          
          {/* Botão Sair da Sala */}
          <Button
            onClick={handleLeaveRoom}
            disabled={isLeaving}
            className="w-full bg-red-600 hover:bg-red-700 text-white gap-2"
          >
            <LogOut className="h-4 w-4" />
            {isLeaving ? "Saindo..." : "Sair da Sala"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});
