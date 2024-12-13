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
import { Button } from "@/components/ui/button";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const currentUser = useUser();
  const { profile, loading, refreshProfile } = useProfileData(userId);
  const { photos } = useGalleryPhotos(profile?.id);

  if (loading) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  if (!profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl text-white mb-4">Perfil não encontrado</h2>
        <Button onClick={() => navigate(-1)}>
          Voltar
        </Button>
      </div>
    </div>;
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