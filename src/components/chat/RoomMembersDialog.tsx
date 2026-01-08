import { memo, useEffect, useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { User, LogOut, Image, Play, Search, ChevronRight } from "lucide-react";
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

interface MediaItem {
  id: string;
  file_url: string;
  type: string;
  created_at: string;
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
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMedia, setIsLoadingMedia] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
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
    window.dispatchEvent(new StorageEvent('storage', {
      key: ROOM_MEMBERS_KEY,
      newValue: JSON.stringify(registry)
    }));
  };

  // Buscar membros
  useEffect(() => {
    if (!open) return;

    const fetchMembers = async () => {
      setIsLoading(true);
      try {
        const registry = getMembersRegistry();
        const roomMembers = registry[roomId] || {};
        const userIds = Object.keys(roomMembers);

        if (userIds.length === 0) {
          setMembers([]);
          setIsLoading(false);
          return;
        }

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

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === ROOM_MEMBERS_KEY) {
        fetchMembers();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(fetchMembers, 3000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [open, roomId]);

  // Buscar mídias da sala
  useEffect(() => {
    if (!open) return;

    const fetchMedia = async () => {
      setIsLoadingMedia(true);
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('id, file_url, type, created_at')
          .eq('room_id', roomId)
          .in('type', ['image', 'video', 'temporary_image', 'temporary_video'])
          .not('file_url', 'is', null)
          .order('created_at', { ascending: false })
          .limit(100);

        if (error) throw error;

        setMedia(data || []);
      } catch (error) {
        console.error('Error fetching media:', error);
      } finally {
        setIsLoadingMedia(false);
      }
    };

    fetchMedia();
  }, [open, roomId]);

  const handleMemberClick = (userId: string) => {
    onOpenChange(false);
    navigate(`/profile/${userId}`);
  };

  const handleLeaveRoom = () => {
    if (!user) return;
    
    setIsLeaving(true);
    
    try {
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

  // Filtrar membros pela pesquisa
  const filteredMembers = useMemo(() => {
    if (!searchTerm.trim()) return members;
    
    const search = searchTerm.toLowerCase();
    return members.filter(member => 
      member.full_name?.toLowerCase().includes(search) ||
      member.username?.toLowerCase().includes(search)
    );
  }, [members, searchTerm]);

  const isVideo = (type: string) => type === 'video' || type === 'temporary_video';

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-dark border-white/10 text-white max-w-sm flex flex-col max-h-[85vh] p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="text-white flex items-center gap-2">
              <User className="h-5 w-5" />
              {roomName}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="flex-1 min-h-0">
            <div className="p-4 space-y-4">
              {/* Seção de Mídias - Carrossel Horizontal */}
              <div className="bg-white/5 rounded-xl p-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-300">Mídia, links e docs</span>
                  <div className="flex items-center gap-1 text-primary">
                    <span className="text-sm font-medium">{media.length}</span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
                
                {isLoadingMedia ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="text-gray-400 text-sm">Carregando...</div>
                  </div>
                ) : media.length === 0 ? (
                  <div className="flex items-center justify-center py-4 gap-2">
                    <Image className="h-5 w-5 text-gray-500" />
                    <span className="text-gray-500 text-sm">Nenhuma mídia</span>
                  </div>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {media.slice(0, 10).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => !isVideo(item.type) && setSelectedImage(item.file_url)}
                        className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-white/10 relative"
                      >
                        {isVideo(item.type) ? (
                          <>
                            <video
                              src={item.file_url}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <Play className="h-4 w-4 text-white fill-white" />
                            </div>
                          </>
                        ) : (
                          <img
                            src={item.file_url}
                            alt="Mídia"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </button>
                    ))}
                    {media.length > 10 && (
                      <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-white/10 flex items-center justify-center">
                        <span className="text-xs text-gray-400">+{media.length - 10}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Campo de Pesquisa */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Pesquisar membros..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>

              {/* Lista de Membros */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-gray-400">{filteredMembers.length} membros</span>
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-gray-400">Carregando...</div>
                  </div>
                ) : filteredMembers.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-gray-400">
                      {searchTerm ? "Nenhum membro encontrado" : "Nenhum membro na sala"}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredMembers.map((member) => (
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
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
          
          {/* Botão Sair da Sala - Fixo no rodapé */}
          <div className="p-4 border-t border-white/10">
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

      {/* Modal de imagem ampliada */}
      {selectedImage && (
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="bg-black border-white/10 p-0 max-w-[90vw] max-h-[90vh]">
            <img
              src={selectedImage}
              alt="Imagem ampliada"
              className="w-full h-full object-contain"
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
});