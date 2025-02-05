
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
  const maxPhotos = 4;

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!user) {
        toast({
          title: "Error",
          description: "You must be logged in to upload photos",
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

      // First, get the profile ID from the profiles table
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        throw profileError;
      }

      const fileExt = file.name.split('.').pop();
      const filePath = `${profileData.id}/${crypto.randomUUID()}.${fileExt}`;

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
          profile_id: profileData.id,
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
      {photos.slice(0, maxPhotos).map((photo) => (
        <div key={photo.id} className="aspect-square rounded-2xl overflow-hidden border border-gray-700/50">
          <img
            src={photo.photo_url}
            alt="Gallery"
            className="w-full h-full object-cover"
          />
        </div>
      ))}
      {isOwnProfile && photos.length < maxPhotos && (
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
