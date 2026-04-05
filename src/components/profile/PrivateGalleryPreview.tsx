import { useState } from "react";
import { Lock, Camera } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PrivateGalleryPreviewProps {
  profileId: string;
  isOwnProfile: boolean;
}

export function PrivateGalleryPreview({ profileId, isOwnProfile }: PrivateGalleryPreviewProps) {
  const user = useUser();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showRequestDialog, setShowRequestDialog] = useState(false);

  // Fetch private gallery photos (owner sees all, others see blurred)
  const { data: privatePhotos } = useQuery({
    queryKey: ['private-gallery', profileId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('private_gallery')
        .select('*')
        .eq('profile_id', profileId)
        .eq('file_type', 'photo')
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  // Check if current user has access
  const { data: accessStatus } = useQuery({
    queryKey: ['private-gallery-access', profileId, user?.id],
    queryFn: async () => {
      if (!user?.id || isOwnProfile) return { hasAccess: isOwnProfile, status: null };
      const { data, error } = await supabase
        .from('private_gallery_requests')
        .select('status')
        .eq('profile_id', profileId)
        .eq('requester_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return { 
        hasAccess: data?.status === 'accepted', 
        status: data?.status || null 
      };
    },
    enabled: !!profileId && !!user?.id,
  });

  // Get the user_id of the profile owner for navigation
  const { data: profileOwner } = useQuery({
    queryKey: ['profile-owner-userid', profileId],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('id', profileId)
        .single();
      return data;
    },
    enabled: !!profileId,
  });

  const requestAccess = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('private_gallery_requests')
        .insert({ profile_id: profileId, requester_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['private-gallery-access', profileId] });
      toast({ title: "Pedido enviado!", description: "Aguarde a aprovação do dono do perfil" });
      setShowRequestDialog(false);
    },
    onError: (error: any) => {
      if (error.message?.includes('duplicate')) {
        toast({ title: "Pedido já enviado", description: "Aguarde a aprovação", variant: "destructive" });
      } else {
        toast({ title: "Erro", description: "Não foi possível enviar o pedido", variant: "destructive" });
      }
      setShowRequestDialog(false);
    },
  });

  const photos = privatePhotos || [];
  const hasAccess = accessStatus?.hasAccess || false;
  const requestStatus = accessStatus?.status;

  const handlePhotoClick = () => {
    if (isOwnProfile) {
      navigate('/galeria-privada');
      return;
    }
    if (hasAccess && profileOwner?.user_id) {
      // Navigate to the profile's private gallery view
      navigate(`/perfil/${profileOwner.user_id}?galeria=privada`);
      return;
    }
    if (requestStatus === 'pending') {
      toast({ title: "Pedido pendente", description: "Aguarde a aprovação do dono do perfil" });
      return;
    }
    if (requestStatus === 'rejected') {
      toast({ title: "Pedido recusado", description: "O dono do perfil recusou seu pedido" });
      return;
    }
    setShowRequestDialog(true);
  };

  return (
    <>
      <div className="flex items-center gap-1.5">
        {[...Array(5)].map((_, i) => {
          const photo = photos[i];
          return (
            <button
              key={i}
              onClick={handlePhotoClick}
              type="button"
              className={`relative h-12 w-12 sm:h-14 sm:w-14 rounded-lg overflow-hidden border border-border/50 bg-card/40 backdrop-blur-sm flex-shrink-0 transition-transform duration-300 hover:scale-[1.03] ${!hasAccess && !isOwnProfile ? 'ring-1 ring-primary/20' : ''}`}
            >
              {photo ? (
                <img
                  src={photo.file_url}
                  alt={`Prévia ${i + 1} da galeria privada`}
                  loading="lazy"
                  className={`w-full h-full object-cover transition-transform duration-300 ${!hasAccess && !isOwnProfile ? 'blur-[4px] scale-110' : 'blur-[2px] scale-105'}`}
                />
              ) : (
                <div className="w-full h-full bg-muted/40 flex items-center justify-center">
                  {isOwnProfile ? (
                    <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                  ) : (
                    <div className="w-full h-full bg-muted/30 blur-sm" />
                  )}
                </div>
              )}
              {!hasAccess && !isOwnProfile && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <Lock className="h-3 w-3 text-white/70" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Request Access Dialog */}
      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent className="bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">Galeria Privada</DialogTitle>
          </DialogHeader>
          <p className="text-gray-300 text-sm">
            Deseja enviar um pedido para ver a galeria privada deste perfil?
          </p>
          <div className="flex gap-3 mt-4">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => setShowRequestDialog(false)}
            >
              Cancelar
            </Button>
            <Button 
              className="flex-1 bg-primary hover:bg-primary/80"
              onClick={() => requestAccess.mutate()}
              disabled={requestAccess.isPending}
            >
              {requestAccess.isPending ? 'Enviando...' : 'Enviar Pedido'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}