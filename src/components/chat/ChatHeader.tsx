import { Button } from "@/components/ui/button";
import { ChevronLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ChatHeaderProps {
  groupName: string;
  onlineUsers: Set<string>;
  messageCount: number;
  onClearMessages: () => void;
  avatarUrl?: string | null;
  userStatus?: { isTyping?: boolean; isRecording?: boolean };
}

export function ChatHeader({ 
  groupName,
  onlineUsers,
  userStatus,
}: ChatHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="fixed top-0 left-0 right-0 z-10">
      <div 
        className="bg-cover bg-center h-48"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80')",
          position: 'relative'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="text-white hover:bg-white/20"
                  onClick={() => navigate(-1)}
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <h2 className="text-xl font-semibold text-white">{groupName}</h2>
              </div>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex space-x-2 p-2 bg-dark border-b border-gray-800">
        <Button variant="ghost" className="rounded-full bg-white/10 text-white hover:bg-white/20">
          Descubra
        </Button>
        <Button variant="ghost" className="rounded-full bg-black text-white hover:bg-black/80">
          Bate-papo
        </Button>
        <Button variant="ghost" className="rounded-full bg-white/10 text-white hover:bg-white/20">
          Membros
        </Button>
        <Button variant="ghost" className="rounded-full bg-white/10 text-white hover:bg-white/20">
          Fotos
        </Button>
        <Button variant="ghost" className="rounded-full bg-white/10 text-white hover:bg-white/20">
          Eventos
        </Button>
      </div>

      <div className="flex items-center justify-between px-4 py-2 bg-dark border-b border-gray-800">
        <div className="flex items-center space-x-2">
          <span className="text-white">Bate-Papo de Áudio ao Vivo</span>
        </div>
        <Button className="bg-red-500 hover:bg-red-600 text-white rounded-full">
          Entrar
        </Button>
      </div>
    </div>
  );
}