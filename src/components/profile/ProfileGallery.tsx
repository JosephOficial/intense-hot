import { Photo } from "./types";

interface ProfileGalleryProps {
  photos: Photo[];
}

export function ProfileGallery({ photos }: ProfileGalleryProps) {
  return (
    <div className="p-4">
      <div className="bg-dark-lighter/50 backdrop-blur-sm rounded-2xl p-4">
        <h2 className="text-2xl font-bold text-white mb-6">
          Galeria Fotos
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {photos.map((photo) => (
            <div key={photo.id} className="aspect-square rounded-2xl overflow-hidden border border-gray-700/50">
              <img
                src={photo.photo_url}
                alt="Gallery"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}