import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search, Crown, UserX, Loader2, UserPlus } from 'lucide-react';
import { useRoomMembers } from '@/hooks/useRoomMembers';
import { UserRoom } from '@/hooks/useUserRooms';

interface ManageMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: UserRoom;
}

export function ManageMembersDialog({ open, onOpenChange, room }: ManageMembersDialogProps) {
  const { members, loading, removeMember, promoteToAdmin } = useRoomMembers(room.id);
  const [searchQuery, setSearchQuery] = useState('');

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const filteredMembers = members.filter(member => 
    member.profile?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.profile?.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRemoveMember = async (memberId: string) => {
    if (confirm('Tem certeza que deseja remover este membro?')) {
      await removeMember(memberId);
    }
  };

  const handlePromoteToAdmin = async (memberId: string) => {
    if (confirm('Tem certeza que deseja promover este membro a administrador?')) {
      await promoteToAdmin(memberId);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[600px] bg-[#1A1F2C] border-white/10 flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-white">
            Gerenciar Membros - {room.name}
          </DialogTitle>
          <div className="text-sm text-gray-400">
            {room.member_count}/{room.max_members} membros
          </div>
        </DialogHeader>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Pesquisar membros..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-[#262B38] border-white/10 text-white placeholder:text-gray-400"
          />
        </div>

        {/* Members List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">
                {searchQuery ? 'Nenhum membro encontrado' : 'Nenhum membro no grupo'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 p-3 bg-[#262B38] rounded-lg border border-white/10"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={member.profile?.avatar_url} />
                    <AvatarFallback className="bg-primary text-white">
                      {getInitials(member.profile?.full_name || member.profile?.username || 'U')}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-white truncate">
                        {member.profile?.full_name || member.profile?.username || 'Usuário'}
                      </h4>
                      {member.role === 'admin' && (
                        <Badge variant="secondary" className="text-xs">
                          <Crown className="w-3 h-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">
                      Entrou em {new Date(member.joined_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions - Only show for non-admin members */}
                  {member.role !== 'admin' && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePromoteToAdmin(member.user_id)}
                        className="text-yellow-500 hover:bg-yellow-500/10"
                        title="Promover a Admin"
                      >
                        <Crown className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMember(member.user_id)}
                        className="text-red-400 hover:bg-red-500/10"
                        title="Remover Membro"
                      >
                        <UserX className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-between pt-4 border-t border-white/10">
          <Button
            variant="ghost"
            className="text-primary hover:bg-primary/10"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Adicionar Membro
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            className="bg-primary text-white hover:bg-primary/90"
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}