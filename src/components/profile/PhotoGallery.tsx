import { useUser } from "@supabase/auth-helpers-react";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { ImageViewer } from "./ImageViewer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<{ id: string; url: string } | null>(null);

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

  const handleDeleteClick = (photoId: string, photoUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoToDelete({ id: photoId, url: photoUrl });
    setDeleteDialogOpen(true);
  };

  const handlePhotoDelete = async () => {
    if (!photoToDelete) return;

    try {
      if (!user) {
        toast({
          title: "Erro",
          description: "Você precisa estar logado para excluir fotos",
          variant: "destructive",
        });
        return;
      }

      // Extract file path from URL
      const url = new URL(photoToDelete.url);
      const pathMatch = url.pathname.match(/\/storage\/v1\/object\/public\/user-content\/(.+)/);
      
      if (pathMatch) {
        const filePath = pathMatch[1];
        
        // Delete from storage
        const { error: storageError } = await supabase.storage
          .from('user-content')
          .remove([filePath]);

        if (storageError) {
          console.error('Storage deletion error:', storageError);
        }
      }

      // Delete from database
      const { error: dbError } = await supabase
        .from('gallery_photos')
        .delete()
        .eq('id', photoToDelete.id);

      if (dbError) {
        console.error('Database deletion error:', dbError);
        throw dbError;
      }

      onPhotosUpdate();
      toast({
        title: "Sucesso",
        description: "Foto excluída com sucesso",
      });
    } catch (error: any) {
      console.error('Error deleting photo:', error);
      toast({
        title: "Erro",
        description: `Falha ao excluir foto: ${error.message || 'Erro desconhecido'}`,
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setPhotoToDelete(null);
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {photos.slice(0, maxPhotos).map((photo, index) => (
          <div 
            key={photo.id} 
            className="aspect-square rounded-2xl overflow-hidden border border-gray-700/50 cursor-pointer group relative"
            onClick={() => handleImageClick(index)}
          >
            <img
              src={photo.photo_url}
              alt="Gallery"
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
            />
            {canUpload && (
              <button
                onClick={(e) => handleDeleteClick(photo.id, photo.photo_url, e)}
                className="absolute top-2 right-2 bg-red-600/80 hover:bg-red-700 backdrop-blur-sm text-white p-2.5 rounded-full 
                           opacity-70 md:opacity-0 md:group-hover:opacity-100 
                           transition-all z-10 shadow-lg border-2 border-red-500/50 h-10 w-10 flex items-center justify-center"
                aria-label="Excluir foto"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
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
          open={viewerOpen}
          images={photoUrls}
          currentIndex={currentImageIndex}
          onClose={() => setViewerOpen(false)}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-dark-lighter border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Excluir Foto</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Tem certeza que deseja excluir esta foto? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-dark-lightest text-white border-gray-600 hover:bg-dark-lighter">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePhotoDelete}
              className="bg-primary text-white hover:bg-primary-hover"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
