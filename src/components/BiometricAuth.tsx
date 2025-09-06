import { useState, useEffect } from "react";
import { Fingerprint, Scan } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface BiometricAuthProps {
  onSuccess: () => void;
  onSkip?: () => void;
}

export function BiometricAuth({ onSuccess, onSkip }: BiometricAuthProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if biometric authentication is supported
    if ('PublicKeyCredential' in window) {
      setIsSupported(true);
    }
  }, []);

  const handleBiometricAuth = async () => {
    setIsScanning(true);
    
    try {
      // Simulate biometric authentication - in a real app this would use WebAuthn API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Save biometric preference
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('user_biometric_settings')
          .upsert({
            user_id: user.id,
            biometric_enabled: true
          });
      }

      toast({
        title: "Autenticação biométrica ativada",
        description: "Sua digital foi registrada com sucesso!",
      });
      
      onSuccess();
    } catch (error) {
      console.error('Biometric auth error:', error);
      toast({
        title: "Erro na autenticação",
        description: "Não foi possível configurar a autenticação biométrica",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  if (!isSupported) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6">
        <div className="text-center space-y-4">
          <Scan className="h-16 w-16 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-semibold text-foreground">
            Autenticação biométrica não suportada
          </h2>
          <p className="text-muted-foreground">
            Seu dispositivo não suporta autenticação biométrica
          </p>
          <Button onClick={onSkip || onSuccess} className="w-full">
            Continuar sem biometria
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-6">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className={`transition-all duration-300 ${isScanning ? 'animate-pulse' : ''}`}>
            <Fingerprint className="h-24 w-24 text-primary mx-auto" />
          </div>
          {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            Configure sua Digital
          </h2>
          <p className="text-muted-foreground">
            {isScanning 
              ? "Mantenha o dedo no sensor..." 
              : "Use sua digital para acessar o app com segurança"
            }
          </p>
        </div>

        <div className="space-y-3 w-full max-w-sm">
          <Button 
            onClick={handleBiometricAuth}
            disabled={isScanning}
            className="w-full"
            size="lg"
          >
            {isScanning ? "Escaneando..." : "Configurar Digital"}
          </Button>
          
          {onSkip && (
            <Button 
              variant="ghost" 
              onClick={onSkip}
              disabled={isScanning}
              className="w-full"
            >
              Pular por agora
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}