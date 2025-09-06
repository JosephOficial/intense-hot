
import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { PinDots } from "./pin/PinDots";
import { PinPad } from "./pin/PinPad";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/button";

const PIN_LENGTH = 4;
const CORRECT_PIN = "1234"; // Em uma aplicação real, isso viria do backend/storage

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [showPin, setShowPin] = useState(false);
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

    fetchUserCounts();
  }, []);

  const handleNumberClick = (number: string) => {
    if (pin.length < PIN_LENGTH) {
      const newPin = pin + number;
      setPin(newPin);
      
      if (newPin.length === PIN_LENGTH) {
        if (newPin === CORRECT_PIN) {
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
          </div>

          <PinPad onNumberClick={handleNumberClick} onClear={handleClear} />
        </div>
      </div>
    </div>
  );
}
