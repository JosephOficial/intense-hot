import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { PinDots } from "./pin/PinDots";
import { PinPad } from "./pin/PinPad";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Fingerprint } from "lucide-react";
import { Button } from "./ui/button";
import { OptimizedBackgroundImage } from "./optimized/OptimizedBackgroundImage";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";
import { useBiometricOptIn } from "@/hooks/useBiometricOptIn";
import pinBackground from "@/assets/pin-background.webp";

const PIN_LENGTH = 4;
const CORRECT_PIN = "1234"; // Em uma aplicação real, isso viria do backend/storage

export function PinLock({
  onUnlock
}: {
  onUnlock: () => void;
}) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const { toast } = useToast();
  const { isAvailable, isLoading, authenticate, isMobile } = useBiometricAuth();
  const { enabled, enable } = useBiometricOptIn();

  // Tentar autenticação biométrica automaticamente em mobile
  useEffect(() => {
    console.log('PinLock useEffect - isMobile:', isMobile, 'isAvailable:', isAvailable, 'isLoading:', isLoading);
    
    if (isMobile && isAvailable && !isLoading && enabled) {
      console.log('Chamando autenticação biométrica automaticamente...');
      handleBiometricAuth();
    } else {
      console.log('Condições não atendidas para autenticação automática');
    }
  }, [isMobile, isAvailable, isLoading, enabled]);

  const handleBiometricAuth = async () => {
    console.log('handleBiometricAuth chamado');

    // Feedback amigável quando não suportado
    if (!isMobile) {
      toast({
        title: 'Biometria indisponível no navegador',
        description: 'Use o app instalado (Android/iOS) para desbloquear com impressão digital.',
      });
      return;
    }

    if (!isAvailable) {
      toast({
        title: 'Biometria desativada',
        description: 'Ative a biometria no seu dispositivo e tente novamente.',
      });
      return;
    }

    const success = await authenticate();
    console.log('Resultado da autenticação:', success);
    
    if (success) {
      toast({
        title: "Autenticado com sucesso",
        description: "Bem-vindo de volta!"
      });
      onUnlock();
    } else {
      console.log('Autenticação biométrica falhou ou foi cancelada');
    }
  };

  const handleEnableBiometrics = async () => {
    console.log('handleEnableBiometrics chamado');

    if (!isMobile) {
      toast({
        title: 'Biometria indisponível no navegador',
        description: 'Use o app instalado (Android/iOS) para ativar a biometria.',
      });
      return;
    }

    if (!isAvailable) {
      toast({
        title: 'Biometria desativada',
        description: 'Ative a biometria nas configurações do dispositivo e tente novamente.',
      });
      return;
    }

    const success = await authenticate();
    if (success) {
      enable();
      toast({
        title: 'Biometria ativada',
        description: 'Você poderá usar sua digital para entrar.'
      });
    }
  };
  const handleNumberClick = (number: string) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + number;
      setPin(newPin);
      if (newPin.length === PIN_LENGTH) {
        if (newPin === CORRECT_PIN) {
          toast({
            title: "PIN correto",
            description: "Bem-vindo de volta!"
          });
          onUnlock();
        } else {
          toast({
            title: "PIN incorreto",
            description: "Por favor, tente novamente",
            variant: "destructive"
          });
          setPin("");
        }
      }
    }
  };
  const handleClear = () => {
    setPin("");
  };
  const togglePinVisibility = () => {
    setShowPin(!showPin);
  };
  return (
    <OptimizedBackgroundImage 
      src={pinBackground} 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center min-h-screen w-full" 
      overlay={true}
    >
      <div className="relative w-full h-full flex items-center justify-center backdrop-blur-sm bg-black/30 rounded-3xl">
        <div className="w-full max-w-md space-y-6 px-4 -mt-16 rounded-xl">
          <div className="flex flex-col items-center justify-center space-y-4">
            <h1 className="text-2xl font-bold text-white">
              Digite sua senha ou use sua impressão digital
            </h1>
            
            <Button
              variant="ghost"
              size="lg"
              onClick={handleBiometricAuth}
              disabled={isLoading}
              className="text-white hover:bg-white/10 flex flex-col items-center gap-2 py-8"
            >
              <Fingerprint className={`h-16 w-16 ${(!isMobile || !isAvailable || isLoading) ? 'opacity-50' : ''}`} />
              <span className="text-sm">
                {!isMobile
                  ? 'Disponível no app (Android/iOS)'
                  : (!isAvailable
                      ? 'Biometria indisponível'
                      : (isLoading ? 'Verificando biometria...' : 'Toque para usar impressão digital'))}
              </span>
            </Button>

            {isMobile && isAvailable && !enabled && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleEnableBiometrics}
                className="text-white border-white/30 hover:bg-white/10"
              >
                Adicionar digital
              </Button>
            )}

            {(!isMobile || !isAvailable) && (
              <>
                <div className="relative w-full flex justify-center items-center">
                  {showPin ? (
                    <div className="text-center">
                      <div className="text-2xl font-mono text-white tracking-widest bg-black/30 px-6 py-2 rounded-lg">
                        {pin.padEnd(PIN_LENGTH, '_')}
                      </div>
                    </div>
                  ) : (
                    <PinDots pinLength={PIN_LENGTH} currentLength={pin.length} />
                  )}
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-white hover:bg-black/20" 
                    onClick={togglePinVisibility}
                  >
                    {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>

                <PinPad onNumberClick={handleNumberClick} onClear={handleClear} />
              </>
            )}

            {isMobile && isAvailable && (
              <div className="pt-4 border-t border-white/20 w-full">
                <p className="text-center text-white/70 text-sm mb-3">Ou use sua senha</p>
                <div className="relative w-full flex justify-center items-center mb-4">
                  {showPin ? (
                    <div className="text-center">
                      <div className="text-2xl font-mono text-white tracking-widest bg-black/30 px-6 py-2 rounded-lg">
                        {pin.padEnd(PIN_LENGTH, '_')}
                      </div>
                    </div>
                  ) : (
                    <PinDots pinLength={PIN_LENGTH} currentLength={pin.length} />
                  )}
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-white hover:bg-black/20" 
                    onClick={togglePinVisibility}
                  >
                    {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                  </Button>
                </div>
                <PinPad onNumberClick={handleNumberClick} onClear={handleClear} />
              </div>
            )}
          </div>
        </div>
      </div>
    </OptimizedBackgroundImage>
  );
}