
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { UseReferralsResult, Referral } from "@/components/referrals/types";
import { useCurrentUserReferral } from "./useCurrentUserReferral";
import { useFetchReferrals } from "./useFetchReferrals";

export function useReferrals(): UseReferralsResult {
  const { toast } = useToast();
  const [isAddingUser, setIsAddingUser] = useState(false);
  const { currentUser } = useCurrentUserReferral();
  const { referrals, isLoading } = useFetchReferrals();

  // Handle joining ranking
  const handleJoinRanking = async (onJoinRanking?: () => void) => {
    if (!currentUser) {
      console.error('Cannot join ranking: Current user not found');
      toast({
        title: "Erro",
        description: "Não foi possível adicionar você ao ranking. Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAddingUser(true);
    
    try {
      // Check if user is already in the list
      const userExists = referrals.some(r => r.user_id === currentUser.user_id);
      
      if (!userExists) {
        // Add current user to the referrals list
        const sorted = [...referrals, currentUser].sort((a, b) => b.referrals - a.referrals);
        
        toast({
          title: "Sucesso!",
          description: "Você foi adicionado ao ranking de indicações!",
          variant: "default",
        });
      } else {
        toast({
          title: "Informação",
          description: "Você já está participando do ranking!",
          variant: "default",
        });
      }
      
      if (onJoinRanking) {
        onJoinRanking();
      }
    } catch (error) {
      console.error('Error joining ranking:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar você ao ranking",
        variant: "destructive",
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  return {
    referrals,
    isLoading,
    currentUser,
    isAddingUser,
    handleJoinRanking
  };
}
