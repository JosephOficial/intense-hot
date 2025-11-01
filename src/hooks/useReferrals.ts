
import { useState, useEffect } from "react";
import { useReferralsList } from "./referrals/useReferralsList";
import { useCurrentUserReferral } from "./referrals/useCurrentUserReferral";
import { useJoinRanking } from "./referrals/useJoinRanking";
import { Referral } from "@/components/referrals/types";

export function useReferrals() {
  const { referrals: fetchedReferrals, isLoading } = useReferralsList();
  const { currentUser } = useCurrentUserReferral();
  const { isAddingUser, handleJoinRanking: joinRankingHandler, handleLeaveRanking: leaveRankingHandler } = useJoinRanking();
  const [referrals, setReferrals] = useState<Referral[]>(fetchedReferrals);

  // Update referrals when fetchedReferrals changes
  useEffect(() => {
    setReferrals(fetchedReferrals);
  }, [fetchedReferrals]);

  const handleJoinRanking = (onJoinRanking?: () => void) => {
    joinRankingHandler(currentUser, referrals, setReferrals, onJoinRanking);
  };

  const handleLeaveRanking = () => {
    leaveRankingHandler(currentUser, referrals, setReferrals);
  };

  return {
    referrals,
    isLoading,
    currentUser,
    isAddingUser,
    handleJoinRanking,
    handleLeaveRanking
  };
}
