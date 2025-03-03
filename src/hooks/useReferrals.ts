
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { UseReferralsResult, Referral } from "@/components/referrals/types";
import { useCurrentUserReferral } from "./useCurrentUserReferral";
import { useFetchReferrals } from "./useFetchReferrals";
import { supabase } from "@/integrations/supabase/client";
import { checkColumnExists } from "@/utils/referralUtils";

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
      // Check if column exists
      const columnsExist = await checkColumnExists('ranking_participant');
      
      // Update user profile to mark them as a ranking participant
      const profileUpdate: Record<string, any> = { ranking_participant: true };
      
      const { error: updateError } = await supabase
        .from('profiles')
        .update(profileUpdate)
        .eq('user_id', currentUser.user_id);
        
      if (updateError) {
        console.error('Error marking user as ranking participant:', updateError);
        toast({
          title: "Erro",
          description: "Não foi possível adicionar você ao ranking",
          variant: "destructive",
        });
        setIsAddingUser(false);
        return;
      }
      
      toast({
        title: "Sucesso!",
        description: "Você foi adicionado ao ranking de indicações!",
        variant: "default",
      });
      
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
