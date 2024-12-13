import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { Pencil, X } from "lucide-react";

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
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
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
        title: "Sucesso",
        description: "Foto adicionada com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao fazer upload da foto",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const updateCaption = async (photoId: string, caption: string) => {
    try {
      const { error } = await supabase
        .from('profile_photos')
        .update({ caption })
        .eq('id', photoId);

      if (error) throw error;

      setEditingCaption(null);
      onPhotosUpdate();
      toast({
        title: "Sucesso",
        description: "Legenda atualizada com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar legenda",
        variant: "destructive",
      });
    }
  };

  const deletePhoto = async (photoId: string) => {
    try {
      const { error } = await supabase
        .from('profile_photos')
        .delete()
        .eq('id', photoId);

      if (error) throw error;

      onPhotosUpdate();
      toast({
        title: "Sucesso",
        description: "Foto removida com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao remover foto",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div key={photo.id} className="relative group">
            <img
              src={photo.photo_url}
              alt={photo.caption || "Foto do perfil"}
              className="w-full h-48 object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
              <div className="absolute inset-0 flex items-center justify-center space-x-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setEditingCaption(photo.id)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => deletePhoto(photo.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {editingCaption === photo.id && (
              <div className="absolute inset-0 bg-black/75 p-2 rounded-lg">
                <Textarea
                  defaultValue={photo.caption || ""}
                  placeholder="Adicione uma legenda..."
                  className="w-full h-24 resize-none"
                  onBlur={(e) => updateCaption(photo.id, e.target.value)}
                />
              </div>
            )}
            {photo.caption && (
              <p className="mt-1 text-sm text-gray-500">{photo.caption}</p>
            )}
          </div>
        ))}
        {photos.length < 5 && (
          <div className="w-full h-48 border-2 border-dashed rounded-lg flex items-center justify-center">
            <Input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploading}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <p className="text-sm text-gray-500">
              {uploading ? "Enviando..." : "Adicionar foto"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}