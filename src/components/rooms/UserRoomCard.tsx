import { useState } from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserRoom } from '@/hooks/useUserRooms';
import { MoreVertical, Users, Crown, Lock, Globe, MessageSquare, Settings, Trash2, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UserRoomCardProps {
  room: UserRoom;
  onEdit?: (room: UserRoom) => void;
  onDelete?: (roomId: string) => void;
  onLeave?: (roomId: string) => void;
  onManageMembers?: (room: UserRoom) => void;
}

export function UserRoomCard({ room, onEdit, onDelete, onLeave, onManageMembers }: UserRoomCardProps) {
  const navigate = useNavigate();
  
  const handleChatClick = () => {
    navigate(`/chat/room/${room.id}`);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="bg-[#262B38] rounded-lg p-4 border border-white/10 hover:border-white/20 transition-all">
      <div className="flex items-start gap-3">
        {/* Room Avatar */}
        <Avatar className="h-12 w-12">
          <AvatarImage src={room.image_url} alt={room.name} />
          <AvatarFallback className="bg-primary text-white">
            {getInitials(room.name)}
          </AvatarFallback>
        </Avatar>

        {/* Room Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-white truncate">{room.name}</h3>
            {room.is_admin && (
              <Crown className="w-4 h-4 text-yellow-500 flex-shrink-0" />
            )}
          </div>
          
          {room.description && (
            <p className="text-sm text-gray-400 mb-2 line-clamp-2">{room.description}</p>
          )}

          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary" className="text-xs">
              {room.room_type === 'private' ? (
                <>
                  <Lock className="w-3 h-3 mr-1" />
                  Privada
                </>
              ) : (
                <>
                  <Globe className="w-3 h-3 mr-1" />
                  Pública
                </>
              )}
            </Badge>
            <div className="flex items-center text-xs text-gray-400">
              <Users className="w-3 h-3 mr-1" />
              {room.member_count}/{room.max_members}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <Button
              onClick={handleChatClick}
              size="sm"
              className="bg-primary text-white hover:bg-primary/90"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Entrar no Chat
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[#1A1F2C] border-white/10">
                {room.is_admin && (
                  <>
                    <DropdownMenuItem 
                      onClick={() => onManageMembers?.(room)}
                      className="text-white hover:bg-white/10"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Gerenciar Membros
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onEdit?.(room)}
                      className="text-white hover:bg-white/10"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Editar Grupo
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onDelete?.(room.id)}
                      className="text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Excluir Grupo
                    </DropdownMenuItem>
                  </>
                )}
                {!room.is_admin && (
                  <DropdownMenuItem 
                    onClick={() => onLeave?.(room.id)}
                    className="text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair do Grupo
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}