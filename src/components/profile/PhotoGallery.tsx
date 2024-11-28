import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Photo {
  id: string;
  photo_url: string;
  caption: string | null;
  order_index: number;
}

interface PhotoGalleryProps {
  photos: Photo[];
  profileId: string;
  onPhotosUpdate: () => void;
}

export function PhotoGallery({ photos, profileId, onPhotosUpdate }: PhotoGalleryProps) {
  const [uploading, setUploading] = useState(false);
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
        .from('profile_photos')
        .insert({
          profile_id: profileId,
          photo_url: publicUrl,
          order_index: photos.length,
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
    <div className="p-4">
      <Tabs defaultValue="popular" className="w-full">
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="popular">Popular</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
        </TabsList>
        <TabsContent value="popular" className="mt-4">
          <div className="grid grid-cols-2 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="relative aspect-square">
                <img
                  src={photo.photo_url}
                  alt={photo.caption || "Profile photo"}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            ))}
            {photos.length < 4 && (
              <div className="aspect-square border-2 border-dashed rounded-xl flex items-center justify-center relative">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploading}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <p className="text-sm text-gray-500">
                  {uploading ? "Uploading..." : "Add photo"}
                </p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="recent" className="mt-4">
          <div className="grid grid-cols-2 gap-4">
            {[...photos].reverse().map((photo) => (
              <div key={photo.id} className="relative aspect-square">
                <img
                  src={photo.photo_url}
                  alt={photo.caption || "Profile photo"}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}