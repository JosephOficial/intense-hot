import { PhotoGallery } from "./PhotoGallery";

interface GallerySectionProps {
  photos: any[];
  userId: string;
  onPhotosUpdate: () => void;
}

export function GallerySection({ photos, userId, onPhotosUpdate }: GallerySectionProps) {
  return (
    <div className="bg-dark-lighter rounded-xl p-6 shadow-lg">
      <h2 className="text-3xl font-bold text-white text-center mb-8">
        Galeria de Fotos
      </h2>
      <PhotoGallery
        photos={photos}
        profileId={userId}
        onPhotosUpdate={onPhotosUpdate}
      />
    </div>
  );
}