import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProfileActionsProps {
  onStartChat: () => void;
}

export function ProfileActions({ onStartChat }: ProfileActionsProps) {
  return (
    <div className="mt-6 space-y-4">
      <Button 
        onClick={onStartChat}
        className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-6 text-xl rounded-xl shadow-lg"
      >
        INICIAR CONVERSA
      </Button>
      
      <div className="flex justify-center space-x-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-8 w-8 ${
              star <= 3 
                ? 'text-yellow-400 fill-yellow-400' 
                : 'text-gray-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}