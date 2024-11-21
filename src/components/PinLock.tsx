import { useState } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

const PIN_LENGTH = 4;
const CORRECT_PIN = "1234"; // In a real app, this would come from backend/storage

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const { toast } = useToast();

  const handlePinComplete = (value: string) => {
    if (value === CORRECT_PIN) {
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
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark"
      style={{
        backgroundImage: "url('/lovable-uploads/ef4bad78-750d-40b9-a97c-730c3c656d51.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      <div className="relative w-full max-w-md space-y-8 px-4 backdrop-blur-sm bg-black/50 rounded-xl p-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <img 
            src="/lovable-uploads/ef4bad78-750d-40b9-a97c-730c3c656d51.png" 
            alt="Intense Hot Logo" 
            className="w-64 h-64 object-contain mb-4"
          />
          <h1 className="text-2xl font-bold text-white">Digite seu PIN</h1>
          <p className="text-gray-400">
            Por favor, digite seu PIN para acessar o app
          </p>
        </div>

        <div className="flex flex-col items-center space-y-6">
          <InputOTP
            maxLength={PIN_LENGTH}
            value={pin}
            onChange={setPin}
            onComplete={handlePinComplete}
            render={({ slots }) => (
              <InputOTPGroup className="gap-4">
                {slots.map((slot, index) => (
                  <InputOTPSlot
                    key={index}
                    {...slot}
                    index={index}
                    className="h-12 w-12 text-xl bg-white/10 border-white/20 text-white"
                  />
                ))}
              </InputOTPGroup>
            )}
          />

          <Button
            onClick={() => setPin("")}
            variant="ghost"
            className="text-primary hover:text-primary/80"
          >
            Limpar
          </Button>
        </div>
      </div>
    </div>
  );
}