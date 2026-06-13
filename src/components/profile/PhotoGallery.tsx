import { useState } from "react";
import { useMediaEditor } from "@/components/chat/useMediaEditor";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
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
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

interface PhotoGalleryProps {
  photos: any[];
  profileId: string;
  onPhotosUpdate: () => void;
  canUpload?: boolean;
}

export function PhotoGallery({ photos, profileId, onPhotosUpdate, canUpload = false }: PhotoGalleryProps) {
  const { toast } = useToast();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<any>(null);
  const [deleteMode, setDeleteMode] = useState(false);
  const maxPhotos = 4;
  const { editFile, dialog: mediaEditorDialog } = useMediaEditor();

  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    setViewerOpen(true);
  };

  const handleNext = () => {
    setCurrentImageIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePrevious = () => {
    setCurrentImageIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('[PhotoGallery] Upload triggered', event.target.files);
    const file = event.target.files?.[0];
    if (!file) {
      console.log('[PhotoGallery] No file selected');
      return;
    }
    console.log('[PhotoGallery] File selected:', { name: file.name, type: file.type, size: file.size });

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erro",
        description: "Por favor, selecione apenas arquivos de imagem",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erro",
        description: "A imagem deve ter no máximo 5MB",
        variant: "destructive",
      });
      return;
    }

    try {
      console.log('[PhotoGallery] Starting upload...');
      const fileExt = file.name.split('.').pop();
      const fileName = `${profileId}/gallery/${Date.now()}.${fileExt}`;
      console.log('[PhotoGallery] Upload path:', fileName);

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(fileName, file);

      console.log('[PhotoGallery] Upload result:', { uploadError });
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(fileName);

      console.log('[PhotoGallery] Public URL:', publicUrl);

      const { error: dbError } = await supabase
        .from('gallery_photos')
        .insert({
          profile_id: profileId,
          photo_url: publicUrl,
        });

      console.log('[PhotoGallery] Insert result:', { dbError });
      if (dbError) throw dbError;

      console.log('[PhotoGallery] Photo uploaded successfully');
      toast({
        title: "Sucesso!",
        description: "Foto adicionada à galeria",
      });

      onPhotosUpdate();
    } catch (error: any) {
      console.error('[PhotoGallery] Complete error:', error);
      console.error('[PhotoGallery] Error details:', {
        message: error.message,
        status: error.status,
        hint: error.hint,
        details: error.details
      });
      toast({
        title: "Erro",
        description: error.message || "Não foi possível adicionar a foto",
        variant: "destructive",
      });
    } finally {
      // Reset input
      event.target.value = '';
    }
  };

  const handleDeleteClick = (photo: any) => {
    setPhotoToDelete(photo);
    setDeleteDialogOpen(true);
    setDeleteMode(false);
  };

  const toggleDeleteMode = () => {
    const newMode = !deleteMode;
    setDeleteMode(newMode);
    if (newMode) {
      toast({
        title: "Modo de exclusão ativado",
        description: "Selecione uma foto para excluir",
      });
    }
  };

  const handlePhotoDelete = async () => {
    if (!photoToDelete) return;

    try {
      console.log('[PhotoGallery] Starting photo delete:', photoToDelete.photo_url);
      
      const path = photoToDelete.photo_url.split('/user-content/')[1];
      console.log('[PhotoGallery] Extracted file path:', path);
      
      const { error: storageError } = await supabase.storage
        .from('user-content')
        .remove([path]);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from('gallery_photos')
        .delete()
        .eq('id', photoToDelete.id);

      if (dbError) throw dbError;

      toast({
        title: "Sucesso!",
        description: "Foto removida da galeria",
      });

      onPhotosUpdate();
    } catch (error) {
      console.error('Error deleting photo:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover a foto",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setPhotoToDelete(null);
    }
  };

  return (
    <>
      {/* Header com Título + Botões */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">
          Galeria de Fotos ({photos.length}/{maxPhotos})
        </h3>
        
        <div className="flex items-center gap-2">
          {/* Botão Adicionar */}
          {canUpload && photos.length < maxPhotos && (
            <>
              <input
                id={`photo-upload-input-${profileId}`}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <label htmlFor={`photo-upload-input-${profileId}`}>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 border-primary text-primary hover:bg-primary/10 cursor-pointer"
                  asChild
                >
                  <span>
                    <Plus className="h-4 w-4" />
                  </span>
                </Button>
              </label>
            </>
          )}
          
          {/* Botão Lixeira (modo seleção) */}
          {canUpload && photos.length > 0 && (
            <Button
              variant="outline"
              size="icon"
              className={`h-8 w-8 border-destructive text-destructive hover:bg-destructive/10 ${
                deleteMode ? 'bg-destructive/20' : ''
              }`}
              onClick={toggleDeleteMode}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <Carousel
        opts={{
          align: "start",
          loop: true,
          slidesToScroll: 1,
        }}
        plugins={[
          Autoplay({
            delay: 3000,
            stopOnInteraction: true,
            stopOnMouseEnter: deleteMode,
          }) as any,
        ]}
        className="w-full"
      >
        <CarouselContent className="-ml-2">
          {photos.map((photo, index) => (
            <CarouselItem key={photo.id} className="pl-2 basis-full md:basis-1/2 lg:basis-1/4">
              <div
                className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer group transition-all ${
                  deleteMode 
                    ? 'ring-2 ring-destructive hover:ring-4' 
                    : 'hover:scale-105'
                }`}
                onClick={() => deleteMode ? handleDeleteClick(photo) : handleImageClick(index)}
              >
                <img
                  src={photo.photo_url}
                  alt={`Foto ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                
                {/* Indicador de modo exclusão */}
                {deleteMode && (
                  <div className="absolute inset-0 bg-destructive/20 backdrop-blur-[2px] flex items-center justify-center">
                    <Trash2 className="h-8 w-8 text-white drop-shadow-lg" />
                  </div>
                )}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        
        <CarouselPrevious className="left-0 bg-background/80 backdrop-blur-sm border-border hover:bg-background/90" />
        <CarouselNext className="right-0 bg-background/80 backdrop-blur-sm border-border hover:bg-background/90" />
      </Carousel>

      {viewerOpen && photos.length > 0 && (
        <ImageViewer
          open={viewerOpen}
          images={photos.map(p => p.photo_url)}
          currentIndex={currentImageIndex}
          onClose={() => setViewerOpen(false)}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-dark-lighter border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Excluir Foto</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Tem certeza que deseja excluir esta foto? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-dark border-gray-700 text-white hover:bg-dark-lighter">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePhotoDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
