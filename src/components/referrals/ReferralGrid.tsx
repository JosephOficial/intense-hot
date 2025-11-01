
import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReferralCard } from "./ReferralCard";
import { ReferralGridProps } from "./types";
import { useReferrals } from "@/hooks/useReferrals";
import { safeGet } from "@/utils/supabaseHelpers";
import { JoinRankingButton } from "./JoinRankingButton";

export function ReferralGrid({ onJoinRanking, showJoinButton }: ReferralGridProps) {
  const { referrals, isLoading, currentUser, isAddingUser, handleJoinRanking, handleLeaveRanking } = useReferrals();
  const [displayedReferrals, setDisplayedReferrals] = useState(referrals);

  console.log('🎨 ReferralGrid render:', { 
    referralsCount: referrals.length, 
    currentUser: currentUser?.full_name,
    showJoinButton,
    isAddingUser,
    currentUserInRanking: currentUser?.in_ranking
  });

  // Filter referrals to only show those who joined the ranking
  useEffect(() => {
    try {
      setDisplayedReferrals(referrals);
    } catch (error) {
      console.error("Error filtering referrals:", error);
      setDisplayedReferrals([]);
    }
  }, [referrals]);
  
  const handleButtonClick = () => {
    console.log('🚀 Calling handleJoinRanking from ReferralGrid');
    handleJoinRanking(onJoinRanking);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  // Só mostrar o botão se o usuário não estiver no ranking ainda
  const shouldShowButton = showJoinButton && currentUser && !currentUser.in_ranking;

  return (
    <>
      <JoinRankingButton 
        showButton={shouldShowButton} 
        onJoinClick={handleButtonClick} 
      />
      
      <ScrollArea className="h-[calc(100vh-8rem)]">
        <div className="container mx-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {displayedReferrals.map((referral, index) => (
              <ReferralCard 
                key={safeGet(referral, 'id', '')} 
                referral={referral} 
                isTopRanked={index === 0}
                isCurrentUser={currentUser ? safeGet(referral, 'user_id', '') === safeGet(currentUser, 'user_id', '') : false}
                onLeaveRanking={currentUser && safeGet(referral, 'user_id', '') === safeGet(currentUser, 'user_id', '') ? handleLeaveRanking : undefined}
              />
            ))}
          </div>
        </div>
      </ScrollArea>
    </>
  );
}
