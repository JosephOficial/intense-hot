import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface Photo {
  id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
}

interface PhotoGalleryProps {
  photos: Photo[];
  profileId: string;
  onPhotosUpdate: () => void;
}

export function PhotoGallery({ photos, profileId, onPhotosUpdate }: PhotoGalleryProps) {
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const { toast } = useToast();

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const filePath = `${profileId}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      const { error: insertError } = await supabase
        .from('gallery_photos')
        .insert({
          profile_id: profileId,
          photo_url: publicUrl,
        });

      if (insertError) throw insertError;

      onPhotosUpdate();
      toast({
        title: "Success",
        description: "Photo added successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload photo",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        {photos.map((photo) => (
          <div 
            key={photo.id} 
            onClick={() => setSelectedPhoto(photo)}
            className="aspect-square rounded-xl overflow-hidden bg-dark-lighter cursor-pointer hover:opacity-90 transition-opacity"
          >
            <img
              src={photo.photo_url}
              alt={photo.caption || "Gallery photo"}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
        {photos.length < 4 && (
          <div className="aspect-square border-2 border-dashed border-gray-600 rounded-xl flex items-center justify-center relative bg-dark-lighter hover:border-cyan-500 transition-colors">
            <Input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploading}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <p className="text-sm text-gray-400">
              {uploading ? "Uploading..." : "Add photo"}
            </p>
          </div>
        )}
      </div>

      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="sm:max-w-[90vw] h-[90vh] p-0 bg-transparent border-0">
          {selectedPhoto && (
            <img
              src={selectedPhoto.photo_url}
              alt={selectedPhoto.caption || "Gallery photo"}
              className="w-full h-full object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}