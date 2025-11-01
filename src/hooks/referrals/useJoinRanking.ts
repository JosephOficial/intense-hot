
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Referral } from "@/components/referrals/types";
import { supabase } from "@/integrations/supabase/client";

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
      toast({
        title: "Erro",
        description: "Não foi possível adicionar você ao ranking. Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAddingUser(true);
    
    try {
      // Atualizar no banco de dados
      const { error } = await supabase
        .from('profiles')
        .update({ 
          in_ranking: true,
          joined_ranking_at: new Date().toISOString()
        })
        .eq('user_id', currentUser.user_id);
      
      if (error) throw error;
      
      // Adicionar ao estado local imediatamente (optimistic update)
      const userExists = referrals.some(r => r.user_id === currentUser.user_id);
      
      if (!userExists) {
        setReferrals(prev => {
          const updated = [...prev, { ...currentUser, in_ranking: true }];
          return updated.sort((a, b) => b.referrals - a.referrals);
        });
      }
      
      toast({
        title: "Sucesso!",
        description: "Você entrou no ranking de indicações!",
        variant: "default",
      });
      
      if (onJoinRanking) {
        onJoinRanking();
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível entrar no ranking",
        variant: "destructive",
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleLeaveRanking = async (
    currentUser: Referral | null,
    referrals: Referral[],
    setReferrals: React.Dispatch<React.SetStateAction<Referral[]>>
  ) => {
    if (!currentUser) {
      toast({
        title: "Erro",
        description: "Não foi possível sair do ranking. Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAddingUser(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          in_ranking: false,
          joined_ranking_at: null
        })
        .eq('user_id', currentUser.user_id);
      
      if (error) throw error;
      
      // Remover do estado local (optimistic update)
      setReferrals(prev => prev.filter(r => r.user_id !== currentUser.user_id));
      
      toast({
        title: "Removido do ranking",
        description: "Você saiu do ranking. Suas indicações continuam ativas.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível sair do ranking",
        variant: "destructive",
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  return {
    isAddingUser,
    handleJoinRanking,
    handleLeaveRanking
  };
}
