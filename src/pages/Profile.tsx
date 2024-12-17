import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileActions } from "@/components/profile/ProfileActions";
import { StatusCards } from "@/components/profile/StatusCards";
import { GallerySection } from "@/components/profile/GallerySection";

interface Profile {
  id: string;
  user_id: string;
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

interface Photo {
  id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
}

export default function Profile() {
  const { userId } = useParams();
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    if (!userId) {
      toast({
        title: "Error",
        description: "User ID is required",
        variant: "destructive",
      });
      navigate('/');
      return;
    }

    getProfile();
    getPhotos();
  }, [userId, user]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!userId) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        throw error;
      }
      
      if (data) setProfile(data);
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
      if (!userId) return;
      
      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', userId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching photos:', error);
        throw error;
      }
      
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
      <ProfileHeader 
        profile={profile}
        isOwnProfile={user?.id === profile.user_id}
      />
      
      <StatusCards profile={profile} />

      <div className="container max-w-md p-6 space-y-6">
        <GallerySection
          photos={photos}
          userId={userId}
          onPhotosUpdate={getPhotos}
        />

        {user?.id === profile.user_id && (
          <Button onClick={handleLogout} variant="destructive" className="w-full">
            Logout
          </Button>
        )}
      </div>
      
      <BottomNav />
    </div>
  );
}