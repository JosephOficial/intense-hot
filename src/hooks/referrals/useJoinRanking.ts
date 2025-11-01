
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
    console.log('🎯 handleJoinRanking called', { currentUser, referralsCount: referrals.length });
    
    if (!currentUser) {
      console.error('❌ Cannot join ranking: Current user not found');
      toast({
        title: "Erro",
        description: "Não foi possível adicionar você ao ranking. Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAddingUser(true);
    
    try {
      console.log('📝 Updating database for user:', currentUser.user_id);
      
      // Atualizar no banco de dados
      const { error } = await supabase
        .from('profiles')
        .update({ 
          in_ranking: true,
          joined_ranking_at: new Date().toISOString()
        })
        .eq('user_id', currentUser.user_id);
      
      if (error) {
        console.error('❌ Database update error:', error);
        throw error;
      }
      
      console.log('✅ Database updated successfully');
      
      // Adicionar ao estado local imediatamente (optimistic update)
      const userExists = referrals.some(r => r.user_id === currentUser.user_id);
      
      if (!userExists) {
        console.log("➕ Adding user to ranking list:", currentUser);
        
        setReferrals(prev => {
          const updated = [...prev, { ...currentUser, in_ranking: true }];
          return updated.sort((a, b) => b.referrals - a.referrals);
        });
      } else {
        console.log("ℹ️ User already in ranking list");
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
      console.error('❌ Error joining ranking:', error);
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
    console.log('🚪 handleLeaveRanking called', { currentUser });
    
    if (!currentUser) {
      console.error('❌ Cannot leave ranking: Current user not found');
      toast({
        title: "Erro",
        description: "Não foi possível sair do ranking. Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAddingUser(true);
    
    try {
      console.log('📝 Updating database to remove user from ranking:', currentUser.user_id);
      
      const { error } = await supabase
        .from('profiles')
        .update({ 
          in_ranking: false,
          joined_ranking_at: null
        })
        .eq('user_id', currentUser.user_id);
      
      if (error) {
        console.error('❌ Database update error:', error);
        throw error;
      }
      
      console.log('✅ Database updated - user removed from ranking');
      
      // Remover do estado local (optimistic update)
      setReferrals(prev => prev.filter(r => r.user_id !== currentUser.user_id));
      
      console.log('✅ Local state updated - user removed from list');
      
      toast({
        title: "Removido do ranking",
        description: "Você saiu do ranking. Suas indicações continuam ativas.",
      });
    } catch (error) {
      console.error('❌ Error leaving ranking:', error);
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
