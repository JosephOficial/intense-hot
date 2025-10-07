import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { PinDots } from "./pin/PinDots";
import { PinPad } from "./pin/PinPad";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/button";
import { OptimizedBackgroundImage } from "./optimized/OptimizedBackgroundImage";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";
import { useBiometricStorage } from "@/hooks/useBiometricStorage";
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
  const [showBiometric, setShowBiometric] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { toast } = useToast();
  const { isAvailable, authenticate, isMobile, isLoading } = useBiometricAuth();
  const { enabled: biometricEnabled } = useBiometricStorage();

  const handleBiometricAuth = async () => {
    setIsAuthenticating(true);
    
    toast({
      title: "Toque no sensor para autenticar",
      description: "Use sua impressão digital",
    });

    const result = await authenticate();
    setIsAuthenticating(false);

    if (result.success) {
      toast({
        title: "Impressão digital reconhecida",
        description: "Bem-vindo de volta!",
      });
      onUnlock();
    } else {
      toast({
        title: "Falha na leitura",
        description: result.error || "Tente novamente",
        variant: "destructive",
      });
    }
  };

  // Tentar autenticação automática ao carregar (apenas em mobile)
  useEffect(() => {
    if (isMobile && isAvailable && biometricEnabled && !isLoading) {
      handleBiometricAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, isAvailable, biometricEnabled, isLoading]);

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
      <div className="relative w-full h-full flex items-center justify-center backdrop-blur-sm bg-black/30">
        <div className="w-full max-w-md space-y-8 px-4">
          <div className="flex flex-col items-center justify-center space-y-8">
            <h1 className="text-3xl font-bold text-white text-center">
              {showBiometric && isAvailable ? "Use sua impressão digital para entrar" : "Digite sua senha"}
            </h1>
            
            {showBiometric && isAvailable && !isLoading && (
              <div className="flex flex-col items-center space-y-6">
                <button
                  onClick={handleBiometricAuth}
                  disabled={isAuthenticating}
                  className="relative group"
                >
                  <div className={`w-32 h-32 rounded-full bg-white/10 backdrop-blur-md border-2 border-white/30 flex items-center justify-center transition-all duration-300 ${isAuthenticating ? 'animate-pulse scale-105' : 'hover:scale-110 hover:bg-white/20'}`}>
                    <svg 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      className="w-16 h-16 text-white"
                      strokeWidth="1.5"
                    >
                      <path d="M12 2C10.5 2 9.5 3 9.5 4.5V7.5C9.5 9 10.5 10 12 10C13.5 10 14.5 9 14.5 7.5V4.5C14.5 3 13.5 2 12 2Z" />
                      <path d="M12 10V22" />
                      <path d="M7 11C7 11 6 12 6 13.5C6 15 7 16 7 16" />
                      <path d="M17 11C17 11 18 12 18 13.5C18 15 17 16 17 16" />
                      <path d="M9.5 10.5C9.5 10.5 8.5 11.5 8.5 13C8.5 14.5 9.5 15.5 9.5 15.5" />
                      <path d="M14.5 10.5C14.5 10.5 15.5 11.5 15.5 13C15.5 14.5 14.5 15.5 14.5 15.5" />
                      <path d="M12 18C10 18 8.5 19 8 20.5C7.5 21.5 7.5 22 8 22H16C16.5 22 16.5 21.5 16 20.5C15.5 19 14 18 12 18Z" />
                    </svg>
                  </div>
                  {isAuthenticating && (
                    <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
                  )}
                </button>
                
                <Button
                  onClick={() => setShowBiometric(false)}
                  variant="ghost"
                  className="text-white/80 hover:text-white hover:bg-white/10"
                >
                  Entrar com senha
                </Button>
              </div>
            )}
            
            {(!showBiometric || !isAvailable) && (
              <div className="w-full space-y-4">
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
                
                {isAvailable && (
                  <Button
                    onClick={() => setShowBiometric(true)}
                    variant="ghost"
                    className="w-full text-white/80 hover:text-white hover:bg-white/10 mt-4"
                  >
                    Usar impressão digital
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </OptimizedBackgroundImage>
  );
}