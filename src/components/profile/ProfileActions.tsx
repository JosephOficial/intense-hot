import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface ProfileActionsProps {
  isOwnProfile: boolean;
  onEditProfile: () => void;
  onStartChat: () => void;
}

export function ProfileActions({ isOwnProfile, onEditProfile, onStartChat }: ProfileActionsProps) {
  return (
    <div className="w-full px-6 space-y-4">
      {isOwnProfile ? (
        <Button 
          onClick={onEditProfile}
          className="w-full bg-cyan-500 hover:bg-cyan-600 text-xl py-6"
        >
          EDITAR PERFIL
        </Button>
      ) : (
        <Button 
          onClick={onStartChat}
          className="w-full bg-cyan-500 hover:bg-cyan-600 text-xl py-6"
        >
          INICIAR CONVERSA
        </Button>
      )}
    </div>
  );
}