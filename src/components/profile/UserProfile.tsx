import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PhotoGallery } from "./PhotoGallery";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileRating } from "./ProfileRating";
import { ProfileActions } from "./ProfileActions";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      getProfile();
    }
  }, [userId]);

  const getProfile = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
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

  const handleEditProfile = () => {
    navigate('/registro');
  };

  const handleStartChat = () => {
    if (!currentUser || !profile) return;
    navigate(`/chat/direct/${profile.id}`);
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="min-h-screen bg-dark">
      <ProfileHeader 
        avatarUrl={profile.avatar_url}
        fullName={profile.full_name}
        city={profile.city}
        state={profile.state}
      />

      <ProfileRating rating={3} />

      <ProfileActions 
        isOwnProfile={isOwnProfile}
        onEditProfile={handleEditProfile}
        onStartChat={handleStartChat}
      />

      <div className="p-6">
        <h2 className="text-3xl font-bold text-white text-center mb-6">
          Galeria Fotos
        </h2>
        <PhotoGallery
          photos={[]}
          profileId={profile.id}
          onPhotosUpdate={() => {}}
        />
      </div>
    </div>
  );
}