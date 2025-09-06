
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Referral } from "@/components/referrals/types";

export function useJoinRanking() {
  const [isAddingUser, setIsAddingUser] = useState(false);
  const { toast } = useToast();

  const handleJoinRanking = async (
    currentUser: Referral | null, 
    referrals: Referral[], 
    setReferrals: React.Dispatch<React.SetStateAction<Referral[]>>, 
    onJoinRanking?: () => void
  ) => {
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
      const userExists = referrals.some(r => r.user_id === currentUser.user_id);
      
      if (!userExists) {
        console.log("Adding user to referrals:", currentUser);
        
        setReferrals(prev => {
          const updated = [...prev, currentUser];
          return updated.sort((a, b) => b.referrals - a.referrals);
        });
        
        toast({
          title: "Sucesso!",
          description: "Você foi adicionado ao ranking de indicações!",
          variant: "default",
        });
      } else {
        console.log("User already exists in referrals list");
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
    isAddingUser,
    handleJoinRanking
  };
}
