import { Button } from "@/components/ui/button";

interface ProfileActionsProps {
  onStartChat: () => void;
}

export function ProfileActions({ onStartChat }: ProfileActionsProps) {
  return (
    <div className="space-y-4">
      <Button 
        onClick={onStartChat}
        className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-6 text-xl rounded-xl shadow-lg"
      >
        INICIAR CONVERSA
      </Button>
      
      <Button
        variant="outline"
        className="w-full bg-transparent border-cyan-500 text-cyan-500 hover:bg-cyan-500/10 py-6 text-xl rounded-xl"
      >
        SEGUIR PERFIL
      </Button>
    </div>
  );
}