import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { ChevronLeft, MapPin } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BottomNav } from "@/components/BottomNav";
import { GallerySection } from "@/components/profile/GallerySection";
import { ProfileRating } from "@/components/profile/ProfileRating";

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
  average_rating?: number;
}

interface Photo {
  id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
}

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState<number>();

  useEffect(() => {
    if (userId) {
      getProfile();
      getPhotos();
      if (currentUser) {
        getUserRating();
      }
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
        .single();

      if (error) throw error;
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

  const getUserRating = async () => {
    try {
      const { data, error } = await supabase
        .from('profile_ratings')
        .select('rating')
        .eq('profile_id', userId)
        .eq('rater_id', currentUser?.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) setUserRating(data.rating);
    } catch (error) {
      console.error('Error fetching user rating:', error);
    }
  };

  const handleStartChat = () => {
    if (!currentUser || !profile) return;
    navigate(`/chat/${profile.user_id}`);
  };

  const handleRatingUpdate = (newRating: number) => {
    setUserRating(newRating);
    getProfile();
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = currentUser?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-dark">
      {/* Header Section */}
      <div className="relative h-[40vh]">
        <button 
          onClick={() => navigate(-1)} 
          className="absolute top-6 left-6 z-10 text-white p-2"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
        
        <div className="absolute inset-0">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-gray-800 to-dark" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
        </div>

        <div className="absolute bottom-6 left-6 right-6 text-white">
          <h1 className="text-3xl font-bold mb-2">{profile.full_name}</h1>
          <div className="flex items-center text-gray-200">
            <MapPin className="h-5 w-5 mr-1" />
            <span>
              {profile.city}
              {profile.state && `, ${profile.state}`}
            </span>
          </div>
        </div>

        {isOwnProfile && (
          <Button 
            variant="outline" 
            className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 text-white border-none"
            onClick={() => navigate('/register')}
          >
            Editar Perfil
          </Button>
        )}
      </div>

      {/* Rating Section */}
      <div className="p-4">
        <ProfileRating
          profileId={profile.id}
          initialRating={profile.average_rating || 0}
          userRating={userRating}
          onRatingUpdate={handleRatingUpdate}
          className="mb-4"
        />

        {!isOwnProfile && (
          <Button 
            onClick={handleStartChat}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 text-xl font-bold rounded-xl shadow-lg"
          >
            Iniciar Conversa
          </Button>
        )}
      </div>

      {/* Gallery Section */}
      <GallerySection
        photos={photos}
        userId={userId || ""}
        onPhotosUpdate={getPhotos}
      />

      <BottomNav />
    </div>
  );
}