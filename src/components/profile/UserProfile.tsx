import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { ProfileCover } from "./ProfileCover";
import { ProfileActions } from "./ProfileActions";
import { ProfileGallery } from "./ProfileGallery";
import { useProfileData } from "./hooks/useProfileData";
import { useGalleryPhotos } from "./hooks/useGalleryPhotos";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const currentUser = useUser();
  const { profile, loading } = useProfileData(userId);
  const { photos } = useGalleryPhotos(userId);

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