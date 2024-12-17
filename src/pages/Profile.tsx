import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ProfileCover } from "@/components/profile/ProfileCover";
import { ProfileInfo } from "@/components/profile/ProfileInfo";
import { GallerySection } from "@/components/profile/GallerySection";
import { StatusCards } from "@/components/profile/StatusCards";
import { ProfileActions } from "@/components/profile/ProfileActions";
import { ProfileRating } from "@/components/profile/ProfileRating";
import { Button } from "@/components/ui/button";
import type { Profile as ProfileType } from "@/components/profile/types";

export default function Profile() {
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [userRating, setUserRating] = useState<number>();

  useEffect(() => {
    if (user) {
      getProfile();
      getPhotos();
      getUserRating();
      updateAvailabilityStatus();
    }
  }, [user]);

  const createInitialProfile = async () => {
    try {
      const initialProfile = {
        user_id: user?.id,
        full_name: "Novo Usuário",
        age: 18,
        marital_status: "single",
        city: "",
        state: "",
        privacy_settings: {
          bio: "public",
          contact: "private",
          interests: "public"
        }
      };

      const { data: newProfile, error } = await supabase
        .from('profiles')
        .insert(initialProfile)
        .select()
        .single();

      if (error) throw error;
      return newProfile;
    } catch (error) {
      console.error('Error creating initial profile:', error);
      throw error;
    }
  };

  const getUserRating = async () => {
    if (!user || !profile) return;

    try {
      const { data, error } = await supabase
        .from('profile_ratings')
        .select('rating')
        .eq('rater_id', user.id)
        .eq('profile_id', profile.id)
        .maybeSingle();

      if (error) throw error;
      if (data) setUserRating(data.rating);
    } catch (error) {
      console.error('Error fetching user rating:', error);
    }
  };

  const updateAvailabilityStatus = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ availability_status: 'online' })
        .eq('user_id', user.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating availability status:', error);
    }
  };

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        // Create initial profile if none exists
        const newProfile = await createInitialProfile();
        setProfile(newProfile as ProfileType);
        
        toast({
          title: "Bem-vindo!",
          description: "Por favor, complete suas informações de perfil.",
        });
        return;
      }

      setProfile(data as ProfileType);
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
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ availability_status: 'offline' })
        .eq('user_id', user?.id);

      if (error) throw error;

      await supabase.auth.signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error during logout:', error);
      toast({
        title: "Error",
        description: "Failed to logout properly",
        variant: "destructive",
      });
    }
  };

  const handleRatingUpdate = () => {
    getProfile();
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = user?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-dark">
      <ProfileCover 
        profile={profile}
        isOwnProfile={isOwnProfile}
      />
      
      {!isOwnProfile && (
        <>
          <ProfileActions
            rating={profile.average_rating}
            onStartChat={() => navigate(`/chat/${profile.user_id}`)}
          />
          <div className="p-4">
            <ProfileRating
              profileId={profile.id}
              initialRating={profile.average_rating}
              onRatingUpdate={handleRatingUpdate}
              className="mb-4"
            />
          </div>
        </>
      )}

      <StatusCards profile={profile} />

      <ProfileInfo 
        profile={profile}
        isOwnProfile={isOwnProfile}
        onProfileUpdate={getProfile}
      />

      <GallerySection
        photos={photos}
        userId={user?.id || ""}
        onPhotosUpdate={getPhotos}
      />

      {isOwnProfile && (
        <div className="p-4">
          <Button 
            onClick={handleLogout} 
            variant="destructive" 
            className="w-full"
          >
            Logout
          </Button>
        </div>
      )}
      
      <BottomNav />
    </div>
  );
}