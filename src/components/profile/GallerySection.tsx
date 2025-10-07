import { PhotoGallery } from "./PhotoGallery";

interface GallerySectionProps {
  photos: any[];
  profileId: string;
  onPhotosUpdate: () => void;
  isOwnProfile?: boolean;
}

export function GallerySection({ photos, profileId, onPhotosUpdate, isOwnProfile = false }: GallerySectionProps) {
  return (
    <div className="p-4">
      <div className="bg-dark-lighter/80 backdrop-blur-sm rounded-2xl p-4">
        <h2 className="text-2xl font-bold text-white text-center mb-6">
          Galeria Fotos
        </h2>
        <PhotoGallery
          photos={photos}
          profileId={profileId}
          onPhotosUpdate={onPhotosUpdate}
          canUpload={isOwnProfile}
        />
      </div>
    </div>
  );
}