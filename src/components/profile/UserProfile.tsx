import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ProfileHeader } from "./ProfileHeader";
import { GallerySection } from "./GallerySection";
import { ProfileRating } from "./ProfileRating";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      getProfile();
      getPhotos();
    }
  }, [userId]);

  const getProfile = async () => {
    try {
      setLoading(true);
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

  const startChat = () => {
    if (!currentUser || !profile) return;
    navigate(`/chat/direct/${profile.user_id}`);
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = currentUser?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-dark">
      {/* Back Button */}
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

      {/* Action Buttons */}
      {!isOwnProfile && (
        <div className="px-4 -mt-4 relative z-10 space-y-4">
          <Button 
            onClick={startChat}
            className="w-full bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-600 hover:to-cyan-500 text-white py-6 text-xl rounded-2xl shadow-lg"
          >
            INICIAR CONVERSA
          </Button>
          
          <div className="flex justify-center">
            <ProfileRating rating={3} />
          </div>
        </div>
      )}

      {/* Photo Gallery Section */}
      <GallerySection
        photos={photos}
        userId={userId || ""}
        onPhotosUpdate={getPhotos}
      />
    </div>
  );
}