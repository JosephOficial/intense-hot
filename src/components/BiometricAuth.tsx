import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Fingerprint, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface BiometricAuthProps {
  onSuccess: () => void;
  onSkip?: () => void;
}

export function BiometricAuth({ onSuccess, onSkip }: BiometricAuthProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if biometric authentication is supported
    const checkSupport = async () => {
      if ('credentials' in navigator && 'create' in navigator.credentials) {
        try {
          const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          setIsSupported(available);
        } catch (error) {
          console.log('Biometric not supported:', error);
          setIsSupported(false);
        }
      }
    };
    
    checkSupport();
  }, []);

  const enrollBiometric = async () => {
    if (!isSupported) {
      toast({
        title: "Biometria não suportada",
        description: "Seu dispositivo não suporta autenticação biométrica",
        variant: "destructive",
      });
      return;
    }

    setIsEnrolling(true);

    try {
      // Create a credential for biometric authentication
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array(32),
          rp: {
            name: "Intense Hot",
            id: window.location.hostname,
          },
          user: {
            id: new Uint8Array(16),
            name: "user@example.com",
            displayName: "Usuário",
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
          attestation: "direct",
        },
      });

      if (credential) {
        // Save biometric settings to database
        const user = (await supabase.auth.getUser()).data.user;
        if (user) {
          await supabase.from('user_biometric_settings').upsert({
            user_id: user.id,
            biometric_enabled: true,
            fingerprint_data: credential.id, // In production, this should be properly encrypted
          });
        }

        toast({
          title: "Biometria configurada",
          description: "Autenticação biométrica ativada com sucesso!",
        });
        onSuccess();
      }
    } catch (error) {
      console.error('Biometric enrollment failed:', error);
      toast({
        title: "Erro na configuração",
        description: "Não foi possível configurar a biometria",
        variant: "destructive",
      });
    } finally {
      setIsEnrolling(false);
    }
  };

  const authenticateWithBiometric = async () => {
    try {
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge: new Uint8Array(32),
          timeout: 60000,
          userVerification: "required",
        },
      });

      if (assertion) {
        onSuccess();
      }
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      toast({
        title: "Falha na autenticação",
        description: "Não foi possível autenticar com biometria",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-card p-8 rounded-2xl border border-border max-w-md w-full mx-4">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-4 rounded-full">
              <Fingerprint className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold mb-2">Segurança Biométrica</h2>
          <p className="text-muted-foreground mb-6">
            {isSupported 
              ? "Configure sua impressão digital ou reconhecimento facial para maior segurança"
              : "Seu dispositivo não suporta autenticação biométrica"
            }
          </p>

          <div className="space-y-4">
            {isSupported && (
              <Button 
                onClick={enrollBiometric} 
                disabled={isEnrolling}
                className="w-full"
                size="lg"
              >
                <Shield className="mr-2 h-4 w-4" />
                {isEnrolling ? "Configurando..." : "Configurar Biometria"}
              </Button>
            )}
            
            {onSkip && (
              <Button 
                onClick={onSkip} 
                variant="outline" 
                className="w-full"
                size="lg"
              >
                Pular por agora
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}