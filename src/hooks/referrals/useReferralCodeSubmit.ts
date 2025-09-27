
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function useReferralCodeSubmit() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const submitReferralCode = async (referralCode: string) => {
    if (!referralCode.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, insira um código de indicação válido",
        variant: "destructive",
      });
      return false;
    }
    
    setIsSubmitting(true);
    
    try {
      // Sistema de referrals temporariamente desabilitado
      // até que as colunas necessárias sejam criadas na tabela profiles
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
      setIsSubmitting(false);
    }
  };
  
  return {
    isSubmitting,
    submitReferralCode
  };
}
