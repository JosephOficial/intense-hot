import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { PinDots } from "./pin/PinDots";
import { PinPad } from "./pin/PinPad";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/button";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";
import { useBiometricStorage } from "@/hooks/useBiometricStorage";
import { useRecentLogins } from "@/hooks/useRecentLogins";
import { useSavedAccounts } from "@/hooks/useSavedAccounts";
import { supabase } from "@/integrations/supabase/client";
import { OptimizedAvatar } from "./optimized/OptimizedAvatar";
import pinIntro from "@/assets/pin-intro.gif.asset.json";


const PIN_LENGTH = 4;
const CORRECT_PIN = "1234"; // Em uma aplicação real, isso viria do backend/storage

export function PinLock({
  onUnlock
}: {
  onUnlock: () => void;
}) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { toast } = useToast();
  const { isAvailable, authenticate, isMobile, isLoading } = useBiometricAuth();
  const { enabled: biometricEnabled } = useBiometricStorage();
  const { recentLogins } = useRecentLogins();
  const { accounts, removeAccount } = useSavedAccounts();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = recentLogins[selectedIndex];

  const handleBiometricAuth = async () => {
    setIsAuthenticating(true);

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
  const handleQuickLogin = async (index: number) => {
    const login = recentLogins[index];
    setSelectedIndex(index);
    if (!login) return;

    setIsAuthenticating(true);
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      // Uma sessão antiga inválida não pode bloquear a entrada rápida.
      if (sessionError) {
        await supabase.auth.signOut({ scope: "local" });
      }

      // Já está logado nessa conta -> só desbloqueia
      if (!sessionError && session?.user?.id === login.user_id) {
        toast({ title: "Entrando...", description: login.full_name || "Bem-vindo de volta!" });
        onUnlock();
        return;
      }

      const account = accounts.find((a) => a.user_id === login.user_id);
      if (!account) {
        toast({
          title: "Entre com sua senha",
          description: "Faça um login normal uma vez para ativar a entrada rápida desta conta.",
        });
        onUnlock();
        return;
      }

      if (!sessionError && session) {
        await supabase.auth.signOut({ scope: "local" });
      }

      const { data, error } = await supabase.auth.setSession({
        access_token: account.access_token,
        refresh_token: account.refresh_token,
      });

      if (error || !data.session || data.session.user.id !== login.user_id) {
        toast({
          title: "Falha na entrada rápida",
          description: "Sua sessão expirou. Faça login novamente.",
          variant: "destructive",
        });
        removeAccount(account.email);
        onUnlock();
        return;
      }

      toast({ title: "Entrando...", description: login.full_name || "Bem-vindo de volta!" });
      onUnlock();
    } catch (error) {
      console.error("[PinLock] Falha na entrada rápida:", error);
      toast({
        title: "Falha na entrada rápida",
        description: "Não foi possível trocar de perfil. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsAuthenticating(false);
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center min-h-screen w-full overflow-hidden">
      <img
        src={pinIntro.url}
        alt="Abertura do aplicativo"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <div className="w-full max-w-md space-y-8 px-4">
          <div className="flex flex-col items-center justify-center space-y-6">
            <button
              type="button"
              onClick={() => handleQuickLogin(selectedIndex)}
              className="flex flex-col items-center gap-3"
            >
              <OptimizedAvatar
                src={selected?.avatar_url}
                alt={selected?.full_name || "Perfil"}
                fallback={(selected?.full_name || "?").charAt(0).toUpperCase()}
                size={96}
                className="w-24 h-24 ring-2 ring-white/60 shadow-xl"
              />
              {selected?.full_name && (
                <p className="text-white/90 text-sm font-medium">{selected.full_name}</p>
              )}
            </button>

            {recentLogins.length > 1 && (
              <div className="flex items-center justify-center gap-4">
                {recentLogins.map((login, index) => (
                  <button
                    key={login.user_id}
                    type="button"
                    onClick={() => handleQuickLogin(index)}
                    className={`rounded-full transition-all ${
                      index === selectedIndex ? "ring-2 ring-primary scale-110" : "opacity-70"
                    }`}
                  >
                    <OptimizedAvatar
                      src={login.avatar_url}
                      alt={login.full_name || "Perfil"}
                      fallback={(login.full_name || "?").charAt(0).toUpperCase()}
                      size={48}
                      className="w-12 h-12"
                    />
                  </button>
                ))}
              </div>
            )}


            <h1 className="text-3xl font-bold text-white text-center">
              Digite sua senha
            </h1>
            
            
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
              <PinPad 
                onNumberClick={handleNumberClick} 
                onClear={handleClear}
                onBiometricClick={isAvailable ? handleBiometricAuth : undefined}
                showBiometric={isAvailable}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}