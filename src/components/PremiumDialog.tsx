import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { createSubscription } from "@/services/PaymentService";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";

interface PremiumDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function PremiumDialog({ open, onOpenChange, onSuccess }: PremiumDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const user = useUser();

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to make a payment",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await createSubscription(user.id);
      
      // Here you would typically redirect to your payment gateway
      // For now, we'll simulate a successful payment
      toast({
        title: "Payment Link Generated",
        description: "You will be redirected to the payment page.",
      });
      
      // Simulate payment success
      setTimeout(() => {
        toast({
          title: "Payment Successful",
          description: "Your premium access has been activated!",
        });
        onSuccess?.();
        onOpenChange(false);
      }, 2000);
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-dark border-gray-800">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold text-white">
            Grupo Premium 🌟
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-300 space-y-4">
            <p className="text-lg">
              Este é um grupo exclusivo para membros premium!
            </p>
            <p>
              Por apenas R$ 9,00, você terá acesso a:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>Conteúdo exclusivo</li>
              <li>Grupos VIP</li>
              <li>Recursos especiais</li>
              <li>Suporte prioritário</li>
            </ul>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-gray-800 text-white hover:bg-gray-700">
            Agora não
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={handlePayment}
            className="bg-primary text-white hover:bg-primary/90"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processando...
              </>
            ) : (
              "Pagar com PIX R$ 9,00"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}