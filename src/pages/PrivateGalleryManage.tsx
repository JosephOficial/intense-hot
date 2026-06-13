import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, Plus, Trash2, Image, Video, Check, X, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaEditor } from "@/components/chat/useMediaEditor";

const MAX_PHOTOS = 10;
const MAX_VIDEOS = 3;

export default function PrivateGalleryManage() {
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const { editFile, dialog: mediaEditorDialog } = useMediaEditor();

  // Get own profile
  const { data: profile } = useQuery({
    queryKey: ['own-profile-id', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user!.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
  });

  // Get gallery items
  const { data: galleryItems } = useQuery({
    queryKey: ['private-gallery-manage', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_gallery')
        .select('*')
        .eq('profile_id', profile!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Get access requests
  const { data: requests } = useQuery({
    queryKey: ['private-gallery-requests-manage', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_gallery_requests')
        .select('*, profiles!private_gallery_requests_requester_id_fkey(full_name, avatar_url)')
        .eq('profile_id', profile!.id)
        .order('created_at', { ascending: false });
      if (error) {
        // Fallback without join
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('private_gallery_requests')
          .select('*')
          .eq('profile_id', profile!.id)
          .order('created_at', { ascending: false });
        if (fallbackError) throw fallbackError;
        return fallbackData || [];
      }
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Fetch requester profiles separately
  const { data: requesterProfiles } = useQuery({
    queryKey: ['requester-profiles', requests?.map(r => r.requester_id)],
    queryFn: async () => {
      if (!requests?.length) return {};
      const requesterIds = [...new Set(requests.map(r => r.requester_id))];
      const { data } = await supabase
        .from('profiles')
        .select('user_id, full_name, avatar_url')
        .in('user_id', requesterIds);
      const map: Record<string, { full_name: string; avatar_url: string | null }> = {};
      data?.forEach(p => { map[p.user_id] = p; });
      return map;
    },
    enabled: !!requests?.length,
  });

  const photos = galleryItems?.filter(i => i.file_type === 'photo') || [];
  const videos = galleryItems?.filter(i => i.file_type === 'video') || [];
  const pendingRequests = requests?.filter(r => r.status === 'pending') || [];

  const handleUpload = async (fileType: 'photo' | 'video') => {
    if (!profile?.id || !user?.id) return;

    if (fileType === 'photo' && photos.length >= MAX_PHOTOS) {
      toast({ title: "Limite atingido", description: `Máximo de ${MAX_PHOTOS} fotos`, variant: "destructive" });
      return;
    }
    if (fileType === 'video' && videos.length >= MAX_VIDEOS) {
      toast({ title: "Limite atingido", description: `Máximo de ${MAX_VIDEOS} vídeos`, variant: "destructive" });
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = fileType === 'photo' ? 'image/*' : 'video/*';
    input.onchange = async (e) => {
      const raw = (e.target as HTMLInputElement).files?.[0];
      if (!raw) return;

      const maxSize = fileType === 'video' ? 100 * 1024 * 1024 : 15 * 1024 * 1024;
      if (raw.size > maxSize) {
        toast({ title: "Arquivo muito grande", description: `Máximo ${fileType === 'video' ? '100MB' : '15MB'}`, variant: "destructive" });
        return;
      }

      let file = raw;
      if (raw.type !== "image/gif") {
        const edited = await editFile(raw, fileType === 'photo' ? 'image' : 'video', {
          title: fileType === 'photo' ? 'Foto privada' : 'Vídeo privado',
        });
        if (!edited) return;
        file = edited.file;
      }

      setUploading(true);
      try {
        const ext = file.name.split('.').pop()?.toLowerCase() || (fileType === 'photo' ? 'jpg' : 'mp4');
        const path = `${user.id}/private_${fileType}_${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('user-content')
          .upload(path, file, { contentType: file.type });
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage.from('user-content').getPublicUrl(path);

        const { error: insertError } = await supabase
          .from('private_gallery')
          .insert({ profile_id: profile.id, file_url: publicUrl, file_type: fileType });
        if (insertError) throw insertError;

        queryClient.invalidateQueries({ queryKey: ['private-gallery-manage'] });
        toast({ title: "Sucesso", description: `${fileType === 'photo' ? 'Foto' : 'Vídeo'} adicionado!` });
      } catch (err: any) {
        toast({ title: "Erro", description: err.message, variant: "destructive" });
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('private_gallery').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['private-gallery-manage'] });
      toast({ title: "Removido" });
    },
  });

  const updateRequest = useMutation({
    mutationFn: async ({ id, status, requesterId }: { id: string; status: string; requesterId: string }) => {
      const { error } = await supabase
        .from('private_gallery_requests')
        .update({ status })
        .eq('id', id);
      if (error) throw error;

      // Send DM when request is accepted
      if (status === 'accepted' && user?.id) {
        await supabase.from('direct_messages').insert({
          sender_id: user.id,
          receiver_id: requesterId,
          content: `🔓 Seu pedido foi aceito! Agora você pode ver minha galeria privada.`,
          type: 'gallery_access',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['private-gallery-requests-manage'] });
      queryClient.invalidateQueries({ queryKey: ['gallery-request-count'] });
      toast({ title: "Pedido atualizado" });
    },
  });

  // Mark requests as seen when viewing
  const markRequestsSeen = useMutation({
    mutationFn: async () => {
      // We use localStorage to track "last seen" timestamp
      localStorage.setItem('gallery_requests_seen_at', new Date().toISOString());
    },
  });

  // Mark as seen on mount
  useState(() => {
    localStorage.setItem('gallery_requests_seen_at', new Date().toISOString());
  });

  return (
    <div className="min-h-screen bg-dark pb-20">
      <div className="sticky top-0 z-10 bg-dark/95 backdrop-blur-sm border-b border-white/5 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)}>
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>
        <h1 className="text-white font-semibold text-lg">Galeria Privada</h1>
      </div>

      <Tabs defaultValue="gallery" className="px-4 mt-4">
        <TabsList className="w-full bg-dark-lighter">
          <TabsTrigger value="gallery" className="flex-1">
            <Image className="h-4 w-4 mr-1" /> Mídia
          </TabsTrigger>
          <TabsTrigger value="requests" className="flex-1 relative">
            <Clock className="h-4 w-4 mr-1" /> Pedidos
            {pendingRequests.length > 0 && (
              <span className="ml-1 bg-primary text-white text-[10px] rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                {pendingRequests.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="gallery" className="space-y-4 mt-4">
          {/* Photos */}
          <Card className="bg-dark-lighter border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-medium">Fotos ({photos.length}/{MAX_PHOTOS})</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpload('photo')}
                  disabled={uploading || photos.length >= MAX_PHOTOS}
                  className="text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" /> Adicionar
                </Button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {photos.map(photo => (
                  <div key={photo.id} className="relative aspect-square rounded-md overflow-hidden group">
                    <img src={photo.file_url} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => deleteItem.mutate(photo.id)}
                      className="absolute top-0.5 right-0.5 bg-red-500/80 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Videos */}
          <Card className="bg-dark-lighter border-gray-800">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-medium">Vídeos ({videos.length}/{MAX_VIDEOS})</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpload('video')}
                  disabled={uploading || videos.length >= MAX_VIDEOS}
                  className="text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" /> Adicionar
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {videos.map(video => (
                  <div key={video.id} className="relative aspect-video rounded-md overflow-hidden group">
                    <video src={video.file_url} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Video className="h-6 w-6 text-white/70" />
                    </div>
                    <button
                      onClick={() => deleteItem.mutate(video.id)}
                      className="absolute top-0.5 right-0.5 bg-red-500/80 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-3 mt-4">
          {pendingRequests.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <Clock className="h-10 w-10 mx-auto mb-3 text-gray-600" />
              <p>Nenhum pedido de acesso pendente</p>
            </div>
          ) : (
            pendingRequests.map(req => {
              const requester = requesterProfiles?.[req.requester_id];
              return (
                <Card key={req.id} className="bg-dark-lighter border-gray-800">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-700 flex-shrink-0">
                      {requester?.avatar_url ? (
                        <img src={requester.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold">
                          {requester?.full_name?.[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        {requester?.full_name || 'Usuário'}
                      </p>
                      <p className="text-gray-400 text-xs">Pendente</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateRequest.mutate({ id: req.id, status: 'accepted', requesterId: req.requester_id })}
                        className="bg-green-500/20 text-green-400 p-2 rounded-full hover:bg-green-500/30"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => updateRequest.mutate({ id: req.id, status: 'rejected', requesterId: req.requester_id })}
                        className="bg-red-500/20 text-red-400 p-2 rounded-full hover:bg-red-500/30"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>

      <BottomNav />
      {mediaEditorDialog}
    </div>
  );
}
