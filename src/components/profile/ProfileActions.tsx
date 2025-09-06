import { Button } from "@/components/ui/button";
import { ProfileRating } from "./ProfileRating";

interface ProfileActionsProps {
  profileId: string;
  rating?: number;
  userRating?: number;
  onRatingUpdate?: (newRating: number) => void;
}

export function ProfileActions({ 
  profileId,
  rating = 0,
  userRating,
  onRatingUpdate 
}: ProfileActionsProps) {
  return (
    <div className="space-y-6">
      <div className="bg-dark-lighter/50 backdrop-blur-sm rounded-xl p-6">
        <ProfileRating
          profileId={profileId}
          initialRating={rating}
          userRating={userRating}
          onRatingUpdate={onRatingUpdate}
          className="mb-6"
        />
      </div>
    </div>
  );
}