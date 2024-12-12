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

  const getUserRating = async () => {
    if (!user || !profile) return;

    try {
      const { data, error } = await supabase
        .from('profile_ratings')
        .select('rating')
        .eq('rater_id', user.id)
        .eq('profile_id', profile.id)
        .single();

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

      // First check if profile exists
      const { data: profiles, error: queryError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id);

      if (queryError) throw queryError;

      // If no profile exists, redirect to registration
      if (!profiles || profiles.length === 0) {
        toast({
          title: "Perfil não encontrado",
          description: "Por favor, complete seu cadastro",
          variant: "destructive",
        });
        navigate('/register');
        return;
      }

      // If profile exists, set it
      setProfile(profiles[0] as ProfileType);
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Erro",
        description: error.message || "Falha ao carregar perfil",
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

  if (loading) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  if (!profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl text-white mb-4">Perfil não encontrado</h2>
        <Button onClick={() => navigate('/register')}>
          Completar Cadastro
        </Button>
      </div>
    </div>;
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