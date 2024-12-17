import { useUser } from "@supabase/auth-helpers-react";
import { Plus } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface PhotoGalleryProps {
  photos: any[];
  profileId: string;
  onPhotosUpdate: () => void;
}

export function PhotoGallery({ photos, profileId, onPhotosUpdate }: PhotoGalleryProps) {
  const user = useUser();
  const { toast } = useToast();
  const isOwnProfile = user?.id === profileId;

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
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

      const { error: dbError } = await supabase
        .from('gallery_photos')
        .insert({
          profile_id: profileId,
          photo_url: publicUrl,
        });

      if (dbError) throw dbError;

      onPhotosUpdate();
      toast({
        title: "Success",
        description: "Photo uploaded successfully",
      });
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast({
        title: "Error",
        description: "Failed to upload photo",
        variant: "destructive",
      });
    }
  };

  return (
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
      {isOwnProfile && (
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
  );
}