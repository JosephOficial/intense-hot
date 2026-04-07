import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";
import { ChevronLeft, Lock, Play } from "lucide-react";
import { useState } from "react";

export default function PrivateGalleryView() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const user = useUser();
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  // Get the profile by user_id
  const { data: profile } = useQuery({
    queryKey: ['profile-by-userid', userId],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .eq('user_id', userId!)
        .single();
      return data;
    },
    enabled: !!userId,
  });

  // Check access
  const { data: hasAccess } = useQuery({
    queryKey: ['gallery-access-check', profile?.id, user?.id],
    queryFn: async () => {
      if (!user?.id || !profile?.id) return false;
      // Owner always has access
      if (userId === user.id) return true;
      const { data } = await supabase
        .from('private_gallery_requests')
        .select('status')
        .eq('profile_id', profile.id)
        .eq('requester_id', user.id)
        .eq('status', 'accepted')
        .maybeSingle();
      return !!data;
    },
    enabled: !!profile?.id && !!user?.id,
  });

  // Get gallery items
  const { data: galleryItems } = useQuery({
    queryKey: ['private-gallery-view', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_gallery')
        .select('*')
        .eq('profile_id', profile!.id)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id && hasAccess === true,
  });

  const photos = galleryItems?.filter(i => i.file_type === 'photo') || [];
  const videos = galleryItems?.filter(i => i.file_type === 'video') || [];

  if (hasAccess === false) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center gap-4">
        <Lock className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Você não tem acesso a esta galeria</p>
        <button onClick={() => navigate(-1)} className="text-primary underline text-sm">Voltar</button>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pb-20">
      <div className="sticky top-0 z-10 bg-dark/95 backdrop-blur-sm border-b border-white/5 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)}>
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          {profile?.avatar_url && (
            <img src={profile.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
          )}
          <h1 className="text-white font-semibold text-lg truncate">
            Galeria de {profile?.full_name || 'Usuário'}
          </h1>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-6">
        {/* Videos - 3 side by side */}
        {videos.length > 0 && (
          <div>
            <h2 className="text-white font-medium mb-3 text-sm uppercase tracking-wide">Vídeos ({videos.length})</h2>
            <div className="grid grid-cols-3 gap-2">
              {videos.map(video => (
                <div key={video.id} className="relative aspect-[9/16] rounded-lg overflow-hidden bg-black">
                  {playingVideo === video.id ? (
                    <video
                      src={video.file_url}
                      className="w-full h-full object-cover"
                      controls
                      autoPlay
                      onEnded={() => setPlayingVideo(null)}
                    />
                  ) : (
                    <button
                      onClick={() => setPlayingVideo(video.id)}
                      className="w-full h-full relative"
                    >
                      <video src={video.file_url} className="w-full h-full object-cover" muted preload="metadata" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <Play className="h-5 w-5 text-white fill-white ml-0.5" />
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Photos - 3 per row */}
        {photos.length > 0 && (
          <div>
            <h2 className="text-white font-medium mb-3 text-sm uppercase tracking-wide">Fotos ({photos.length})</h2>
            <div className="grid grid-cols-3 gap-2">
              {photos.map(photo => (
                <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden bg-black">
                  <img
                    src={photo.file_url}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {(!photos.length && !videos.length && hasAccess) && (
          <div className="text-center text-gray-400 py-16">
            <p>Esta galeria está vazia</p>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
