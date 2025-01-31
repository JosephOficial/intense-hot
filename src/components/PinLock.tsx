import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { PinDots } from "./pin/PinDots";
import { PinPad } from "./pin/PinPad";
import { supabase } from "@/integrations/supabase/client";

const PIN_LENGTH = 4;
const CORRECT_PIN = "1234"; // Em uma aplicação real, isso viria do backend/storage

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);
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
        <div className="absolute top-4 right-4 text-white text-sm">
          <div className="bg-black/40 rounded-lg p-2">
            <p>Total de usuários: {totalUsers}</p>
            <p>Online agora: {onlineUsers}</p>
          </div>
        </div>
        <div className="w-full max-w-md space-y-6 px-4 -mt-40">
          <div className="flex flex-col items-center justify-center space-y-4">
            <h1 className="text-2xl font-bold text-white">Digite sua senha</h1>
            <PinDots pinLength={PIN_LENGTH} currentLength={pin.length} />
          </div>

          <PinPad onNumberClick={handleNumberClick} onClear={handleClear} />
        </div>
      </div>
    </div>
  );
}