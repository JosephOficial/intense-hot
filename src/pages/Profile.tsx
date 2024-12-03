import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { PhotoGallery } from "@/components/profile/PhotoGallery";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { StatusCards } from "@/components/profile/StatusCards";
import { BottomNav } from "@/components/BottomNav";

interface Profile {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string;
  age: number;
  city: string;
  state: string;
  is_couple: boolean;
  partner_name: string | null;
  partner_age: number | null;
  partner_avatar_url: string | null;
  is_premium?: boolean;
}

interface ProfilePhoto {
  id: string;
  photo_url: string;
  caption: string | null;
  order_index: number;
}

export default function Profile() {
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<ProfilePhoto[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      getProfile();
      getPhotos();
    }
  }, [user]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!user?.id) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getPhotos = async () => {
    try {
      if (!user?.id) return;

      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPhotos(data || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      });
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>, isPartner = false) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file || !user) return;

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      const updateData = isPartner
        ? { partner_avatar_url: publicUrl }
        : { avatar_url: publicUrl };

      const { error: updateError } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id);

      if (updateError) throw updateError;

      getProfile();
      toast({
        title: "Sucesso",
        description: "Foto de perfil atualizada com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao fazer upload da imagem",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-dark">
      <ProfileHeader 
        profile={profile}
        onAvatarChange={handleAvatarChange}
        uploading={uploading}
      />
      
      <StatusCards profile={profile} />

      <div className="container max-w-md p-6 space-y-6">
        <div className="rounded-lg bg-dark-lighter p-4">
          <h3 className="text-lg font-medium mb-4 text-white">
            Galeria de Fotos
          </h3>
          <PhotoGallery
            photos={photos}
            profileId={user?.id || ""}
            onPhotosUpdate={getPhotos}
          />
        </div>

        <Button onClick={handleLogout} variant="destructive" className="w-full">
          Logout
        </Button>
      </div>
      
      <BottomNav />
    </div>
  );
}