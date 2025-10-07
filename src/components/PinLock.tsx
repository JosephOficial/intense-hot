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
                      viewBox="0 0 100 100" 
                      fill="none" 
                      stroke="currentColor" 
                      className="w-16 h-16 text-white"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {/* Ranhuras concêntricas da impressão digital */}
                      <path d="M 50 25 Q 35 30, 30 45 Q 28 55, 32 65" />
                      <path d="M 50 25 Q 65 30, 70 45 Q 72 55, 68 65" />
                      <path d="M 50 20 Q 30 25, 24 45 Q 22 58, 27 72" />
                      <path d="M 50 20 Q 70 25, 76 45 Q 78 58, 73 72" />
                      <path d="M 50 15 Q 25 20, 18 45 Q 15 62, 22 80" />
                      <path d="M 50 15 Q 75 20, 82 45 Q 85 62, 78 80" />
                      <path d="M 45 30 C 42 32, 40 38, 40 45 C 40 52, 42 58, 45 62" />
                      <path d="M 55 30 C 58 32, 60 38, 60 45 C 60 52, 58 58, 55 62" />
                      <path d="M 50 35 C 48 37, 47 40, 47 45 C 47 50, 48 53, 50 55" />
                    </svg>
                  </div>
                  {isAuthenticating && (
                    <div className="absolute inset-0 rounded-full bg-white/20 animate-ping" />
                  )}
                </button>
                
                <Button
                  onClick={() => setShowBiometric(false)}
                  variant="ghost"
                  className="text-white/80 hover:text-white hover:bg-white/10 text-lg"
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
                    className="w-full text-white/80 hover:text-white hover:bg-white/10 mt-4 text-lg"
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