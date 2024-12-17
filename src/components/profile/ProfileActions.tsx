import { Button } from "@/components/ui/button";
import { ProfileRating } from "./ProfileRating";

interface ProfileActionsProps {
  onStartChat: () => void;
  profileId: string;
  rating?: number;
  userRating?: number;
  onRatingUpdate?: (newRating: number) => void;
}

export function ProfileActions({ 
  onStartChat, 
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
        
        <Button 
          onClick={onStartChat}
          className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-6 text-xl font-bold rounded-xl shadow-lg uppercase tracking-wider"
        >
          Iniciar Conversa
        </Button>
      </div>
    </div>
  );
}