import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function useReferralOperations() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const joinRanking = async () => {
    setLoading(true);
    
    try {
      // Sistema de referrals temporariamente desabilitado
      toast({
        title: "Informação",
        description: "Sistema de ranking não está disponível no momento",
        variant: "default",
      });
      
      return false;
    } catch (error) {
      console.error('Error joining ranking:', error);
      toast({
        title: "Erro",
        description: "Erro ao entrar no ranking",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const generateReferralCode = async () => {
    setLoading(true);
    
    try {
      // Sistema de referrals temporariamente desabilitado
      toast({
        title: "Informação",
        description: "Sistema de código de indicação não está disponível no momento",
        variant: "default",
      });
      
      return "00";
    } catch (error) {
      console.error('Error generating referral code:', error);
      toast({
        title: "Erro",
        description: "Erro ao gerar código de indicação",
        variant: "destructive",
      });
      return "00";
    } finally {
      setLoading(false);
    }
  };

  const applyReferralCode = async (code: string, userId: string) => {
    setLoading(true);
    
    try {
      // Sistema de referrals temporariamente desabilitado
      toast({
        title: "Informação",
        description: "Sistema de indicações não está disponível no momento",
        variant: "default",
      });
      
      return false;
    } catch (error) {
      console.error('Error applying referral code:', error);
      toast({
        title: "Erro",
        description: "Erro ao processar o código de indicação",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    joinRanking,
    generateReferralCode,
    applyReferralCode
  };
}