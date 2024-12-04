import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

const PIN_LENGTH = 4;
const CORRECT_PIN = "1234"; // In a real app, this would come from backend/storage

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const { toast } = useToast();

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

  const renderPinDots = () => {
    return (
      <div className="flex gap-2 mb-6">
        {Array(PIN_LENGTH)
          .fill(0)
          .map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                pin.length > index ? "bg-primary" : "bg-gray-600"
              }`}
            />
          ))}
      </div>
    );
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
        <div className="w-full max-w-md space-y-6 px-4 -mt-20">
          <div className="flex flex-col items-center justify-center space-y-4">
            <h1 className="text-2xl font-bold text-white">Digite sua senha</h1>
            {renderPinDots()}
          </div>

          <div className="grid grid-cols-3 gap-4 place-items-center mx-auto max-w-[280px]">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
              <Button
                key={number}
                onClick={() => handleNumberClick(number.toString())}
                variant="ghost"
                className="w-14 h-14 rounded-full text-2xl font-semibold text-white bg-white/10 hover:bg-white/20"
              >
                {number}
              </Button>
            ))}
            <Button
              onClick={handleClear}
              variant="ghost"
              className="w-14 h-14 rounded-full text-lg font-semibold text-white bg-white/10 hover:bg-white/20"
            >
              Limpar
            </Button>
            <Button
              onClick={() => handleNumberClick("0")}
              variant="ghost"
              className="w-14 h-14 rounded-full text-2xl font-semibold text-white bg-white/10 hover:bg-white/20"
            >
              0
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}