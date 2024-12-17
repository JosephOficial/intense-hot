import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { ProfileCover } from "./ProfileCover";
import { ProfileActions } from "./ProfileActions";
import { GallerySection } from "./GallerySection";
import { ProfileInfo } from "./ProfileInfo";
import { ProfileRating } from "./ProfileRating";
import { useProfileData } from "./hooks/useProfileData";
import { useGalleryPhotos } from "./hooks/useGalleryPhotos";

export function UserProfile() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const currentUser = useUser();
  
  // Only proceed with queries if we have a valid userId
  const { profile, loading, refreshProfile } = useProfileData(userId || null);
  const { photos } = useGalleryPhotos(profile?.id || null);

  if (!userId) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Invalid user profile</div>;
  }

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
        <>
          <ProfileActions
            rating={profile.average_rating}
            onStartChat={() => navigate(`/chat/${profile.user_id}`)}
          />
          <div className="p-4">
            <ProfileRating
              profileId={profile.id}
              initialRating={profile.average_rating}
              onRatingUpdate={refreshProfile}
              className="mb-4"
            />
          </div>
        </>
      )}

      <ProfileInfo 
        profile={profile}
        isOwnProfile={isOwnProfile}
        onProfileUpdate={refreshProfile}
      />

      <GallerySection
        photos={photos}
        userId={profile.user_id || ""}
        onPhotosUpdate={refreshProfile}
      />
      
      <BottomNav />
    </div>
  );
}