import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PinSetup } from "@/components/pin/PinSetup";
import { useToast } from "@/components/ui/use-toast";

export default function PinReset() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [validToken, setValidToken] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const checkTokenAndRedirect = async () => {
      try {
        // Check if this is a valid password reset session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error || !session) {
          toast({
            title: "Sessão inválida",
            description: "Link de redefinição expirado ou inválido",
            variant: "destructive",
          });
          navigate('/');
          return;
        }
        
        setValidToken(true);
      } catch (error) {
        toast({
          title: "Erro",
          description: "Falha ao verificar sessão",
          variant: "destructive",
        });
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    checkTokenAndRedirect();
  }, [location, navigate, toast]);

  const handlePinSetupComplete = (success: boolean) => {
    if (success) {
      toast({
        title: "PIN redefinido!",
        description: "Sua nova senha foi criada com sucesso",
      });
      navigate('/');
    } else {
      toast({
        title: "Erro",
        description: "Falha ao redefinir PIN",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark">
        <div className="text-white">Carregando...</div>
      </div>
    );
  }

  if (!validToken) {
    return null;
  }

  return <PinSetup onComplete={handlePinSetupComplete} />;
}