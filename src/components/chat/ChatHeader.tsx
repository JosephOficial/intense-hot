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
        className="bg-cover bg-center mx-auto"
        style={{
          backgroundImage: `url(${getGroupImage(groupName)})`,
          position: 'relative',
          height: '40vh',
          maxWidth: '90%',
          borderRadius: '0 0 20px 20px'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent rounded-b-[20px]">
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

function getGroupImage(groupName: string): string {
  const imageMap: Record<string, string> = {
    "ADMCS'S 🔥 Intense Hot 🔥": "https://media.giphy.com/media/26BROrSHlmyzzHf3i/giphy.gif",
    "Hot Zone 🔥": "https://media.giphy.com/media/3o7qE6YCcFRVHp6BRe/giphy.gif",
    "Singles Party 🎉": "https://media.giphy.com/media/l2JhL0Gpfbvs4Y07e/giphy.gif",
    "After Hours 🌙": "https://media.giphy.com/media/3o7rc6sa2RvKo8K5EI/giphy.gif",
    "VIP Lounge ⭐": "https://media.giphy.com/media/l46CcBBrJNis5YPy8/giphy.gif",
    "Festeiros SP": "https://media.giphy.com/media/26uf7yJapo82e48yA/giphy.gif",
    "Baladas Top": "https://media.giphy.com/media/3o7qDU4rf54dCI6y8M/giphy.gif",
    "Rolês Aleatórios": "https://media.giphy.com/media/26BRvQJ3ke9rHRPyg/giphy.gif",
    "Barzinho": "https://media.giphy.com/media/3o7qDWp7hxhi1N8oF2/giphy.gif",
    "Festas Temáticas": "https://media.giphy.com/media/26BRzQS5HXcEWM7du/giphy.gif"
  };

  return imageMap[groupName] || "https://media.giphy.com/media/26BROrSHlmyzzHf3i/giphy.gif";
}