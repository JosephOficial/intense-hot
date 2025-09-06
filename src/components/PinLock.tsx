
import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { PinDots } from "./pin/PinDots";
import { PinPad } from "./pin/PinPad";
import { PinSetup } from "./pin/PinSetup";
import { PinResetDialog } from "./pin/PinResetDialog";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Fingerprint, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

const PIN_LENGTH = 4;

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [showPin, setShowPin] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [userPin, setUserPin] = useState<string | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUserCounts = async () => {
      // Get total users
      const { count: total } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      
      setTotalUsers(total || 0);

      // Subscribe to presence for online users
      const channel = supabase.channel('online_users')
        .on('presence', { event: 'sync' }, () => {
          const state = channel.presenceState();
          setOnlineUsers(Object.keys(state).length);
        })
        .subscribe();

      return () => {
        channel.unsubscribe();
      };
    };

    const loadUserPin = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsFirstTime(true);
          return;
        }

        const { data: pinData } = await supabase
          .from('user_pins')
          .select('pin_hash, biometric_enabled')
          .eq('user_id', user.id)
          .maybeSingle();

        if (pinData) {
          setUserPin(pinData.pin_hash);
          setBiometricEnabled(pinData.biometric_enabled);
        } else {
          setIsFirstTime(true);
        }
      } catch (error) {
        console.error('Error loading PIN:', error);
        setIsFirstTime(true);
      }
    };

    fetchUserCounts();
    loadUserPin();
  }, []);

  const hashPin = async (pinValue: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pinValue);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleNumberClick = async (number: string) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + number;
      setPin(newPin);
      
      if (newPin.length === PIN_LENGTH) {
        try {
          const hashedPin = await hashPin(newPin);
          
          if (hashedPin === userPin) {
            toast({
              title: "PIN correto",
              description: "Bem-vindo de volta!",
            });
            onUnlock();
          } else {
            toast({
              title: "PIN incorreto",
              description: "Por favor, tente novamente",
              variant: "destructive",
            });
            setPin("");
          }
        } catch (error) {
          toast({
            title: "Erro",
            description: "Falha ao verificar PIN",
            variant: "destructive",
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

  const handleBiometric = async () => {
    if ('credentials' in navigator) {
      try {
        const credential = await navigator.credentials.create({
          publicKey: {
            challenge: new Uint8Array(32),
            rp: { name: "Intense App" },
            user: {
              id: new Uint8Array(16),
              name: "user@example.com",
              displayName: "User",
            },
            pubKeyCredParams: [{ alg: -7, type: "public-key" }],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
            },
          },
        });

        if (credential) {
          toast({
            title: "Autenticação biométrica",
            description: "Bem-vindo de volta!",
          });
          onUnlock();
        }
      } catch (error) {
        toast({
          title: "Erro na biometria",
          description: "Use seu PIN para entrar",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Biometria não disponível",
        description: "Use seu PIN para entrar",
        variant: "destructive",
      });
    }
  };

  const handleSetupComplete = (success: boolean) => {
    if (success) {
      setShowSetup(false);
      // Reload user PIN after setup
      const loadUserPin = async () => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: pinData } = await supabase
              .from('user_pins')
              .select('pin_hash, biometric_enabled')
              .eq('user_id', user.id)
              .maybeSingle();

            if (pinData) {
              setUserPin(pinData.pin_hash);
              setBiometricEnabled(pinData.biometric_enabled);
              setIsFirstTime(false);
            }
          }
        } catch (error) {
          console.error('Error reloading PIN:', error);
        }
      };
      loadUserPin();
    }
  };

  if (showSetup || isFirstTime) {
    return <PinSetup onComplete={handleSetupComplete} />;
  }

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
        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center">
          <div className="bg-black/30 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-lg transition-all duration-300 hover:border-[#ea384c] hover:border-opacity-70 hover:shadow-[#ea384c]/20">
            <div className="space-y-2 font-mono">
              <div className="flex items-center justify-between gap-4">
                <div className="text-primary text-xl">
                  <span className="opacity-70">Total:</span>
                  <span className="ml-2 text-2xl">{totalUsers.toString().padStart(2, '0')}</span>
                </div>
                <div className="w-px h-8 bg-primary/20" />
                <div className="text-primary text-xl">
                  <span className="opacity-70">Online:</span>
                  <span className="ml-2 text-2xl">{onlineUsers.toString().padStart(2, '0')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md space-y-6 px-4 -mt-40">
          <div className="flex flex-col items-center justify-center space-y-4">
            <h1 className="text-2xl font-bold text-white">Digite sua senha</h1>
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
            
            {/* Biometric and Reset buttons */}
            <div className="flex space-x-4 w-full max-w-xs">
              {biometricEnabled && (
                <Button
                  onClick={handleBiometric}
                  variant="ghost"
                  className="flex-1 text-white hover:bg-white/20 flex items-center gap-2"
                >
                  <Fingerprint size={18} />
                  Biometria
                </Button>
              )}
              <Button
                onClick={() => setShowResetDialog(true)}
                variant="ghost"
                className="flex-1 text-white hover:bg-white/20 flex items-center gap-2"
              >
                <RotateCcw size={16} />
                Redefinir
              </Button>
            </div>
          </div>

          <PinPad onNumberClick={handleNumberClick} onClear={handleClear} />
        </div>
        
        <PinResetDialog 
          open={showResetDialog}
          onClose={() => setShowResetDialog(false)}
          onSuccess={() => {
            setShowResetDialog(false);
            setShowSetup(true);
          }}
        />
      </div>
    </div>
  );
}
