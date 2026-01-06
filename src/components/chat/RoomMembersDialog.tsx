import { memo, useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { User, LogOut, Image, Play } from "lucide-react";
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

  // Buscar membros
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

  const photos = media.filter(m => m.type === 'image' || m.type === 'temporary_image');
  const videos = media.filter(m => m.type === 'video' || m.type === 'temporary_video');

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-dark border-white/10 text-white max-w-sm flex flex-col max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <User className="h-5 w-5" />
              {roomName}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="members" className="flex-1 flex flex-col min-h-0">
            <TabsList className="grid w-full grid-cols-2 bg-white/5">
              <TabsTrigger value="members" className="data-[state=active]:bg-primary">
                Membros ({members.length})
              </TabsTrigger>
              <TabsTrigger value="media" className="data-[state=active]:bg-primary">
                Mídias ({media.length})
              </TabsTrigger>
            </TabsList>

            {/* Aba de Membros */}
            <TabsContent value="members" className="flex-1 min-h-0 mt-2">
              <ScrollArea className="h-[45vh]">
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
            </TabsContent>

            {/* Aba de Mídias */}
            <TabsContent value="media" className="flex-1 min-h-0 mt-2">
              <ScrollArea className="h-[45vh]">
                {isLoadingMedia ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-gray-400">Carregando mídias...</div>
                  </div>
                ) : media.length === 0 ? (
                  <div className="flex items-center justify-center py-8 flex-col gap-2">
                    <Image className="h-12 w-12 text-gray-500" />
                    <div className="text-gray-400">Nenhuma mídia na sala</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Fotos */}
                    {photos.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                          <Image className="h-4 w-4" />
                          Fotos ({photos.length})
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                          {photos.map((photo) => (
                            <button
                              key={photo.id}
                              onClick={() => setSelectedImage(photo.file_url)}
                              className="aspect-square rounded-lg overflow-hidden bg-white/5 hover:opacity-80 transition-opacity"
                            >
                              <img
                                src={photo.file_url}
                                alt="Foto"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Vídeos */}
                    {videos.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
                          <Play className="h-4 w-4" />
                          Vídeos ({videos.length})
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                          {videos.map((video) => (
                            <div
                              key={video.id}
                              className="aspect-square rounded-lg overflow-hidden bg-white/5 relative"
                            >
                              <video
                                src={video.file_url}
                                className="w-full h-full object-cover"
                                onClick={(e) => {
                                  const videoEl = e.currentTarget;
                                  if (videoEl.paused) {
                                    videoEl.play();
                                  } else {
                                    videoEl.pause();
                                  }
                                }}
                              />
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="bg-black/50 rounded-full p-2">
                                  <Play className="h-4 w-4 text-white fill-white" />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
          
          <div className="pt-2 border-t border-white/10">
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
