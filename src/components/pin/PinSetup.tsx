import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { PinDots } from "./PinDots";
import { PinPad } from "./PinPad";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Fingerprint } from "lucide-react";

const PIN_LENGTH = 4;

interface PinSetupProps {
  onComplete: (success: boolean) => void;
}

export function PinSetup({ onComplete }: PinSetupProps) {
  const [step, setStep] = useState<'setup' | 'confirm' | 'biometric'>('setup');
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const { toast } = useToast();

  const hashPin = async (pinValue: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pinValue);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleNumberClick = (number: string) => {
    if (step === 'setup') {
      if (pin.length < PIN_LENGTH) {
        const newPin = pin + number;
        setPin(newPin);
        
        if (newPin.length === PIN_LENGTH) {
          setTimeout(() => {
            setStep('confirm');
          }, 500);
        }
      }
    } else if (step === 'confirm') {
      if (confirmPin.length < PIN_LENGTH) {
        const newConfirmPin = confirmPin + number;
        setConfirmPin(newConfirmPin);
        
        if (newConfirmPin.length === PIN_LENGTH) {
          if (newConfirmPin === pin) {
            setStep('biometric');
          } else {
            toast({
              title: "PINs não conferem",
              description: "Tente novamente",
              variant: "destructive",
            });
            setPin("");
            setConfirmPin("");
            setStep('setup');
          }
        }
      }
    }
  };

  const handleClear = () => {
    if (step === 'setup') {
      setPin("");
    } else if (step === 'confirm') {
      setConfirmPin("");
    }
  };

  const togglePinVisibility = () => {
    setShowPin(!showPin);
  };

  const setupBiometric = async (enable: boolean) => {
    setBiometricEnabled(enable);
    await savePinToDatabase(enable);
  };

  const savePinToDatabase = async (biometric: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const pinHash = await hashPin(pin);
      
      const { error } = await supabase
        .from('user_pins')
        .upsert({
          user_id: user.id,
          pin_hash: pinHash,
          biometric_enabled: biometric,
        });

      if (error) throw error;

      toast({
        title: "PIN configurado!",
        description: "Sua senha foi criada com sucesso",
      });
      
      onComplete(true);
    } catch (error) {
      console.error('Error saving PIN:', error);
      toast({
        title: "Erro",
        description: "Falha ao salvar PIN",
        variant: "destructive",
      });
      onComplete(false);
    }
  };

  const getCurrentPin = () => {
    return step === 'setup' ? pin : confirmPin;
  };

  const getTitle = () => {
    switch (step) {
      case 'setup':
        return 'Crie sua senha de 4 dígitos';
      case 'confirm':
        return 'Confirme sua senha';
      case 'biometric':
        return 'Ativar biometria?';
      default:
        return '';
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark"
      style={{
        backgroundImage: "url('/lovable-uploads/cbe80537-ef81-4ae7-9cd7-20046601c3b9.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      <div className="relative w-full h-full flex items-center justify-center backdrop-blur-sm bg-black/20">
        <div className="w-full max-w-md space-y-6 px-4">
          <div className="flex flex-col items-center justify-center space-y-4">
            <h1 className="text-2xl font-bold text-white text-center">{getTitle()}</h1>
            
            {step !== 'biometric' && (
              <div className="relative w-full flex justify-center items-center">
                {showPin ? (
                  <div className="text-center">
                    <div className="text-2xl font-mono text-white tracking-widest bg-black/30 px-6 py-2 rounded-lg">
                      {getCurrentPin().padEnd(PIN_LENGTH, '_')}
                    </div>
                  </div>
                ) : (
                  <PinDots pinLength={PIN_LENGTH} currentLength={getCurrentPin().length} />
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
            )}

            {step === 'biometric' && (
              <div className="text-center space-y-6">
                <div className="flex justify-center">
                  <Fingerprint size={64} className="text-primary" />
                </div>
                <p className="text-white text-center">
                  Deseja usar sua digital para acessar o app rapidamente?
                </p>
                <div className="flex space-x-4">
                  <Button 
                    onClick={() => setupBiometric(false)}
                    variant="outline" 
                    className="flex-1 text-white border-white hover:bg-white/20"
                  >
                    Não, usar PIN
                  </Button>
                  <Button 
                    onClick={() => setupBiometric(true)}
                    className="flex-1 bg-primary hover:bg-primary/90"
                  >
                    Sim, ativar
                  </Button>
                </div>
              </div>
            )}
          </div>

          {step !== 'biometric' && (
            <PinPad onNumberClick={handleNumberClick} onClear={handleClear} />
          )}
        </div>
      </div>
    </div>
  );
}