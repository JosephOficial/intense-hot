import { memo, useEffect, useState, useMemo } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { LogOut, Image, Play, Search, ChevronRight, X, Users } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent } from "@/components/ui/dialog";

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

  const photoCount = media.filter(m => !isVideo(m.type)).length;
  const videoCount = media.filter(m => isVideo(m.type)).length;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent 
          side="bottom" 
          className="bg-background border-border h-[100dvh] p-0 flex flex-col"
        >
          {/* Header Fixo */}
          <SheetHeader className="flex-shrink-0 px-4 py-4 border-b border-border bg-background">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <SheetTitle className="text-foreground text-left">{roomName}</SheetTitle>
                  <p className="text-sm text-muted-foreground">{members.length} participantes</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </SheetHeader>

          {/* Conteúdo Scrollável */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-4 py-4 space-y-6">
              {/* Seção de Mídias */}
              <div className="bg-muted/30 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Image className="h-5 w-5 text-primary" />
                    <span className="font-medium text-foreground">Mídia, links e docs</span>
                  </div>
                  <div className="flex items-center gap-1 text-primary">
                    <span className="text-sm font-medium">{media.length}</span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
                
                {isLoadingMedia ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="text-muted-foreground text-sm">Carregando...</div>
                  </div>
                ) : media.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 gap-2">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                      <Image className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <span className="text-muted-foreground text-sm">Nenhuma mídia compartilhada</span>
                  </div>
                ) : (
                  <>
                    {/* Contadores de mídia */}
                    <div className="flex gap-4 mb-4 text-sm text-muted-foreground">
                      <span>{photoCount} fotos</span>
                      <span>{videoCount} vídeos</span>
                    </div>
                    
                    {/* Grid de mídias */}
                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2">
                      {media.slice(0, 16).map((item) => (
                        <button
                          key={item.id}
                          onClick={() => !isVideo(item.type) && setSelectedImage(item.file_url)}
                          className="aspect-square rounded-xl overflow-hidden bg-muted relative group"
                        >
                          {isVideo(item.type) ? (
                            <>
                              <video
                                src={item.file_url}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/50 transition-colors">
                                <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center">
                                  <Play className="h-4 w-4 text-black fill-black ml-0.5" />
                                </div>
                              </div>
                            </>
                          ) : (
                            <img
                              src={item.file_url}
                              alt="Mídia"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          )}
                        </button>
                      ))}
                      {media.length > 16 && (
                        <div className="aspect-square rounded-xl bg-muted flex items-center justify-center">
                          <span className="text-sm font-medium text-muted-foreground">+{media.length - 16}</span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Campo de Pesquisa */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Pesquisar participantes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 bg-muted/30 border-border text-foreground placeholder:text-muted-foreground rounded-xl"
                />
              </div>

              {/* Lista de Membros */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {filteredMembers.length} {filteredMembers.length === 1 ? 'membro' : 'membros'}
                  </span>
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-muted-foreground">Carregando membros...</div>
                  </div>
                ) : filteredMembers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                      <Users className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <span className="text-muted-foreground">
                      {searchTerm ? "Nenhum membro encontrado" : "Nenhum membro na sala"}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {filteredMembers.map((member) => (
                      <button
                        key={member.id}
                        onClick={() => handleMemberClick(member.user_id)}
                        className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors text-left active:scale-[0.98]"
                      >
                        <div className="relative">
                          <Avatar className="h-14 w-14 border-2 border-primary/20">
                            <AvatarImage 
                              src={member.avatar_url || ''} 
                              alt={member.full_name || 'Membro'}
                              className="object-cover"
                            />
                            <AvatarFallback className="bg-primary/10 text-primary text-lg">
                              {member.full_name?.charAt(0) || 'M'}
                            </AvatarFallback>
                          </Avatar>
                          
                          {member.is_couple && member.partner_avatar_url && (
                            <Avatar className="h-7 w-7 absolute -bottom-1 -right-1 border-2 border-background">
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
                          <p className="font-semibold text-foreground truncate text-base">
                            {member.full_name || 'Usuário'}
                          </p>
                          {member.username && (
                            <p className="text-sm text-muted-foreground truncate">
                              @{member.username}
                            </p>
                          )}
                        </div>

                        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Botão Sair da Sala - Fixo no rodapé */}
          <div className="flex-shrink-0 p-4 border-t border-border bg-background safe-area-bottom">
            <Button
              onClick={handleLeaveRoom}
              disabled={isLeaving}
              variant="destructive"
              className="w-full h-12 gap-2 text-base rounded-xl"
            >
              <LogOut className="h-5 w-5" />
              {isLeaving ? "Saindo..." : "Sair da Sala"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Modal de imagem ampliada */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="bg-black border-none p-0 max-w-[95vw] max-h-[95vh] w-auto">
          <img
            src={selectedImage || ''}
            alt="Imagem ampliada"
            className="max-w-full max-h-[90vh] object-contain"
          />
        </DialogContent>
      </Dialog>
    </>
  );
});
