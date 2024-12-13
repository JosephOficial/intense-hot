import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

interface ProfileActionsProps {
  rating?: number;
  onStartChat: () => void;
}

export function ProfileActions({ onStartChat }: ProfileActionsProps) {
  return (
    <div className="p-4">
      <Button 
        onClick={onStartChat}
        className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-6 text-xl font-bold rounded-xl shadow-lg flex items-center justify-center gap-2"
      >
        <MessageCircle className="h-6 w-6" />
        Iniciar Conversa
      </Button>
    </div>
  );
}