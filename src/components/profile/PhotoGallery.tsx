import { useUser } from "@supabase/auth-helpers-react";
import { Plus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { ImageViewer } from "./ImageViewer";

interface PhotoGalleryProps {
  photos: any[];
  profileId: string;
  onPhotosUpdate: () => void;
  canUpload?: boolean;
}

export function PhotoGallery({ photos, profileId, onPhotosUpdate, canUpload = false }: PhotoGalleryProps) {
  const user = useUser();
  const { toast } = useToast();
  const maxPhotos = 4;
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const photoUrls = photos.slice(0, maxPhotos).map(photo => photo.photo_url);

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setViewerOpen(true);
  };

  const handleNext = () => {
    if (currentImageIndex < photoUrls.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!user) {
        toast({
          title: "Erro",
          description: "Você precisa estar logado para enviar fotos",
          variant: "destructive",
        });
        return;
      }

      if (photos.length >= maxPhotos) {
        toast({
          title: "Limite atingido",
          description: "Você já atingiu o limite máximo de 4 fotos",
          variant: "destructive",
        });
        return;
      }

      const file = event.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erro",
          description: "Por favor, selecione apenas arquivos de imagem",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive",
        });
        return;
      }

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
          cacheControl: '3600'
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase
        .from('gallery_photos')
        .insert({
          profile_id: profileId,
          photo_url: publicUrl,
        });

      if (dbError) {
        console.error('Database error:', dbError);
        throw dbError;
      }

      onPhotosUpdate();
      toast({
        title: "Sucesso",
        description: "Foto enviada com sucesso",
      });
    } catch (error: any) {
      console.error('Error uploading photo:', error);
      toast({
        title: "Erro",
        description: `Falha ao enviar foto: ${error.message || 'Erro desconhecido'}`,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {photos.slice(0, maxPhotos).map((photo, index) => (
          <div 
            key={photo.id} 
            className="aspect-square rounded-2xl overflow-hidden border border-gray-700/50 cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => handleImageClick(index)}
          >
            <img
              src={photo.photo_url}
              alt="Gallery"
              className="w-full h-full object-cover"
            />
          </div>
        ))}
        {canUpload && photos.length < maxPhotos && (
          <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-600 flex items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <Plus className="h-8 w-8 text-gray-400" />
          </label>
        )}
      </div>

      {viewerOpen && (
        <ImageViewer
          images={photoUrls}
          currentIndex={currentImageIndex}
          onClose={() => setViewerOpen(false)}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      )}
    </>
  );
}
