import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

interface ProfileActionsProps {
  rating?: number;
  onStartChat: () => void;
}

export function ProfileActions({ rating = 0, onStartChat }: ProfileActionsProps) {
  const stars = Array.from({ length: 5 }, (_, i) => i < Math.round(rating));

  return (
    <div className="p-4 space-y-4">
      <Button 
        onClick={onStartChat}
        className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 text-xl font-bold rounded-xl shadow-lg"
      >
        Iniciar Conversa
      </Button>

      <div className="flex justify-center space-x-1">
        {stars.map((filled, index) => (
          <Star 
            key={index}
            className={`h-6 w-6 ${filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400'}`}
          />
        ))}
      </div>
    </div>
  );
}