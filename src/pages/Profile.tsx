import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ProfileCover } from "@/components/profile/ProfileCover";
import { ProfileActions } from "@/components/profile/ProfileActions";
import { GallerySection } from "@/components/profile/GallerySection";
import { StatusCards } from "@/components/profile/StatusCards";
import { Button } from "@/components/ui/button";
import { Profile } from "@/components/profile/types";

export default function Profile() {
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      getProfile();
      getPhotos();
    }
  }, [user]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      if (data) setProfile(data as Profile);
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
      if (!user) return;
      
      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', user.id)
        .order('created_at', { ascending: true });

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

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-dark">
      <ProfileCover 
        profile={profile}
        isOwnProfile={true}
      />
      
      <StatusCards profile={profile} />

      <GallerySection
        photos={photos}
        userId={user?.id || ""}
        onPhotosUpdate={getPhotos}
      />

      <div className="p-4">
        <Button 
          onClick={handleLogout} 
          variant="destructive" 
          className="w-full"
        >
          Logout
        </Button>
      </div>
      
      <BottomNav />
    </div>
  );
}