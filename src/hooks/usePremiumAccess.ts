import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { checkSubscriptionStatus } from "@/services/PaymentService";

export const usePremiumAccess = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = useUser();
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<{roomId: string, groupId: string} | null>(null);

  const isPremiumGroup = (groupName: string) => {
    // All groups are premium except "TODAS AS REGIÕES"
    return !groupName.includes("TODAS AS REGIÕES");
  };

  const handleGroupAccess = async (roomId: string, groupId: string, groupName: string) => {
    if (isPremiumGroup(groupName)) {
      try {
        if (!user) {
          toast({
            title: "Erro",
            description: "Você precisa estar logado para acessar grupos premium",
            variant: "destructive",
          });
          return;
        }

        const subscription = await checkSubscriptionStatus(user.id);
        
        if (subscription) {
          navigate(`/chat/${roomId}/${groupId}`);
        } else {
          setPendingNavigation({ roomId, groupId });
          setShowPremiumDialog(true);
        }
      } catch (error) {
        console.error('Error checking subscription:', error);
        toast({
          title: "Erro",
          description: "Falha ao verificar acesso premium",
          variant: "destructive",
        });
      }
    } else {
      navigate(`/chat/${roomId}/${groupId}`);
    }
  };

  const handlePaymentSuccess = () => {
    if (pendingNavigation) {
      navigate(`/chat/${pendingNavigation.roomId}/${pendingNavigation.groupId}`);
      setPendingNavigation(null);
    }
  };

  return {
    showPremiumDialog,
    setShowPremiumDialog,
    handleGroupAccess,
    handlePaymentSuccess
  };
};