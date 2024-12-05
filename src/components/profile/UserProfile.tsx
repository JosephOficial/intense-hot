import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { BottomNav } from "@/components/BottomNav";
import { ProfileCover } from "./ProfileCover";
import { ProfileActions } from "./ProfileActions";
import { ProfileGallery } from "./ProfileGallery";
import { Profile, Photo } from "./types";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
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
      if (!userId) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      if (data) {
        // Validate and transform privacy_settings to ensure correct type
        const privacySettings = typeof data.privacy_settings === 'object' && data.privacy_settings
          ? {
              bio: (data.privacy_settings as any)?.bio === 'private' ? 'private' : 'public',
              contact: (data.privacy_settings as any)?.contact === 'private' ? 'private' : 'public',
              interests: (data.privacy_settings as any)?.interests === 'private' ? 'private' : 'public'
            }
          : {
              bio: 'public',
              contact: 'private',
              interests: 'public'
            };

        const profileData: Profile = {
          ...data,
          privacy_settings: privacySettings
        };
        
        setProfile(profileData);
      }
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
      setPhotos(data as Photo[] || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      });
    }
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  const isOwnProfile = currentUser?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-dark">
      <ProfileCover 
        profile={profile}
        isOwnProfile={isOwnProfile}
      />
      
      {!isOwnProfile && (
        <ProfileActions
          rating={profile.average_rating}
          onStartChat={() => navigate(`/chat/${profile.user_id}`)}
        />
      )}

      <ProfileGallery photos={photos} />
      
      <BottomNav />
    </div>
  );
}