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
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark">
      <div className="w-full max-w-md space-y-8 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Digite seu PIN</h1>
          <p className="mt-2 text-gray-400">
            Por favor, digite seu PIN para acessar o app
          </p>
        </div>

        <div className="flex flex-col items-center space-y-6">
          <InputOTP
            value={pin}
            onChange={setPin}
            maxLength={PIN_LENGTH}
            onComplete={handlePinComplete}
            render={({ slots }) => (
              <InputOTPGroup className="gap-4">
                {slots.map((slot, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    {...slot}
                    className="h-12 w-12 text-xl"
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