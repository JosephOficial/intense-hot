
import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReferralCard } from "./ReferralCard";
import { ReferralGridProps } from "./types";
import { useReferrals } from "@/hooks/useReferrals";

export function ReferralGrid({ onJoinRanking, showJoinButton }: ReferralGridProps) {
  const { referrals, isLoading, currentUser, isAddingUser, handleJoinRanking } = useReferrals();
  const [displayedReferrals, setDisplayedReferrals] = useState(referrals);

  // Automatically join ranking when button is hidden
  useEffect(() => {
    if (!showJoinButton && currentUser && !isAddingUser) {
      handleJoinRanking(onJoinRanking);
    }
  }, [showJoinButton, currentUser, onJoinRanking, isAddingUser, handleJoinRanking]);

  // Filter referrals to only show those who joined the ranking
  useEffect(() => {
    try {
      // The presence of a user in the referrals list means they've joined the ranking
      // This assumes the handleJoinRanking function in useReferrals.ts correctly manages
      // which users are in the ranking
      setDisplayedReferrals(referrals);
    } catch (error) {
      console.error("Error filtering referrals:", error);
      setDisplayedReferrals([]);
    }
  }, [referrals]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-8rem)]">
      <div className="container mx-auto p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {displayedReferrals.map((referral, index) => (
            <ReferralCard 
              key={referral.id} 
              referral={referral} 
              isTopRanked={index === 0}
              isCurrentUser={currentUser ? referral.user_id === currentUser.user_id : false}
            />
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
