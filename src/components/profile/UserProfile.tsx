import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { ChevronLeft } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileActions } from "./ProfileActions";
import { GallerySection } from "./GallerySection";
import { ProfileStats } from "./ProfileStats";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState<number>();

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
    if (currentUser) {
      getUserRating();
    }
  }, [userId, currentUser]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!userId) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        if (error.code === 'PGRST116') {
          toast({
            title: "Profile not found",
            description: "The requested profile does not exist",
            variant: "destructive",
          });
          navigate('/');
          return;
        }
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

  const getUserRating = async () => {
    try {
      if (!userId || !currentUser) return;

      const { data, error } = await supabase
        .from('profile_ratings')
        .select('rating')
        .eq('profile_id', userId)
        .eq('rater_id', currentUser.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) setUserRating(data.rating);
    } catch (error) {
      console.error('Error fetching user rating:', error);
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

  const startChat = () => {
    if (!currentUser || !profile) return;
    navigate(`/chat/direct/${profile.user_id}`);
  };

  const handleRatingUpdate = (newRating: number) => {
    setUserRating(newRating);
    // Optionally refresh the profile to get the updated average rating
    getProfile();
  };

  if (loading) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center text-white">
        <h1 className="text-2xl mb-4">Profile not found</h1>
        <button 
          onClick={() => navigate('/')} 
          className="text-primary hover:underline"
        >
          Return to home
        </button>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-dark">
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-6 left-6 text-white p-2 z-10"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>

      <ProfileHeader 
        profile={profile}
        isOwnProfile={isOwnProfile}
      />

      {!isOwnProfile && (
        <div className="px-4 -mt-4 relative z-10">
          <ProfileActions 
            onStartChat={startChat}
            profileId={profile.id}
            rating={profile.average_rating}
            userRating={userRating}
            onRatingUpdate={handleRatingUpdate}
          />
          <ProfileStats />
        </div>
      )}

      <GallerySection
        photos={photos}
        userId={userId}
        onPhotosUpdate={getPhotos}
      />
    </div>
  );
}