import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Upload, Trash2 } from "lucide-react";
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
  const maxPhotos = 4;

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
    const file = event.target.files?.[0];
    if (!file) return;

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
      const fileExt = file.name.split('.').pop();
      const fileName = `${profileId}/${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase
        .from('gallery_photos')
        .insert({
          profile_id: profileId,
          photo_url: publicUrl,
        });

      if (dbError) throw dbError;

      toast({
        title: "Sucesso!",
        description: "Foto adicionada à galeria",
      });

      onPhotosUpdate();
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a foto",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = (photo: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoToDelete(photo);
    setDeleteDialogOpen(true);
  };

  const handlePhotoDelete = async () => {
    if (!photoToDelete) return;

    try {
      const urlParts = photoToDelete.photo_url.split('/');
      const fileName = urlParts.slice(-2).join('/');

      const { error: storageError } = await supabase.storage
        .from('user-content')
        .remove([fileName]);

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
          }),
        ]}
        className="w-full"
      >
        <CarouselContent className="-ml-2">
          {photos.map((photo, index) => (
            <CarouselItem key={photo.id} className="pl-2 basis-full md:basis-1/2 lg:basis-1/4">
              <div
                className="relative aspect-square rounded-xl overflow-hidden cursor-pointer group transition-transform hover:scale-105"
                onClick={() => handleImageClick(index)}
              >
                <img
                  src={photo.photo_url}
                  alt={`Foto ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {canUpload && (
                  <button
                    onClick={(e) => handleDeleteClick(photo, e)}
                    className="absolute top-2 right-2 p-2 bg-destructive/80 backdrop-blur-sm text-white rounded-full opacity-0 group-hover:opacity-100 md:opacity-100 transition-opacity z-10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </CarouselItem>
          ))}
          
          {canUpload && photos.length < maxPhotos && (
            <CarouselItem className="pl-2 basis-full md:basis-1/2 lg:basis-1/4">
              <label className="relative aspect-square rounded-xl border-2 border-dashed border-gray-600 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors bg-dark-lighter/50">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-400">Adicionar Foto</span>
                <span className="text-xs text-gray-500 mt-1">
                  {photos.length}/{maxPhotos}
                </span>
              </label>
            </CarouselItem>
          )}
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
