import { memo, useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { User } from "lucide-react";

interface RoomMember {
  id: string;
  user_id: string;
  profile: {
    id: string;
    user_id: string;
    username: string | null;
    full_name: string;
    avatar_url: string | null;
    is_couple: boolean | null;
    partner_avatar_url: string | null;
  } | null;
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
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;

    const fetchMembers = async () => {
      setIsLoading(true);
      try {
        // Buscar membros da sala
        const { data: roomMembers, error: membersError } = await supabase
          .from('room_members')
          .select('id, user_id')
          .eq('room_id', roomId);

        if (membersError) throw membersError;

        if (!roomMembers || roomMembers.length === 0) {
          setMembers([]);
          setIsLoading(false);
          return;
        }

        // Buscar perfis dos membros
        const userIds = roomMembers.map(m => m.user_id);
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, user_id, username, full_name, avatar_url, is_couple, partner_avatar_url')
          .in('user_id', userIds);

        if (profilesError) throw profilesError;

        // Combinar dados
        const membersWithProfiles = roomMembers.map(member => ({
          ...member,
          profile: profiles?.find(p => p.user_id === member.user_id) || null
        }));

        setMembers(membersWithProfiles);
      } catch (error) {
        console.error('Error fetching room members:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMembers();

    // Escutar mudanças em tempo real nos membros da sala
    const channel = supabase
      .channel(`room_members_${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_members',
        filter: `room_id=eq.${roomId}`
      }, () => {
        fetchMembers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [open, roomId]);

  const handleMemberClick = (userId: string) => {
    onOpenChange(false);
    navigate(`/profile/${userId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-dark border-white/10 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <User className="h-5 w-5" />
            Membros da Sala
          </DialogTitle>
          <p className="text-sm text-gray-400">{roomName}</p>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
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
                  onClick={() => handleMemberClick(member.profile?.user_id || member.user_id)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left"
                >
                  <div className="relative">
                    <Avatar className="h-12 w-12 border-2 border-primary/30">
                      <AvatarImage 
                        src={member.profile?.avatar_url || ''} 
                        alt={member.profile?.full_name || 'Membro'}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-primary/20 text-primary">
                        {member.profile?.full_name?.charAt(0) || 'M'}
                      </AvatarFallback>
                    </Avatar>
                    
                    {/* Avatar do parceiro para casais */}
                    {member.profile?.is_couple && member.profile?.partner_avatar_url && (
                      <Avatar className="h-6 w-6 absolute -bottom-1 -right-1 border-2 border-dark">
                        <AvatarImage 
                          src={member.profile.partner_avatar_url} 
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
                      {member.profile?.full_name || 'Usuário'}
                    </p>
                    {member.profile?.username && (
                      <p className="text-sm text-gray-400 truncate">
                        @{member.profile.username}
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
        
        <div className="pt-2 border-t border-white/10">
          <p className="text-sm text-gray-400 text-center">
            {members.length} {members.length === 1 ? 'membro' : 'membros'} na sala
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
});
