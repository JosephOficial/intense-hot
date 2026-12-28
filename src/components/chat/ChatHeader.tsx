import { Button } from "@/components/ui/button";
import { ChevronLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { RoomMembersDialog } from "./RoomMembersDialog";

interface ChatHeaderProps {
  groupName: string;
  groupImage?: string;
  onlineUsers: Set<string>;
  messageCount: number;
  onClearMessages: () => void;
  avatarUrl?: string | null;
  userStatus?: {
    isTyping?: boolean;
    isRecording?: boolean;
  };
  onOpenSettings?: () => void;
  showSettings?: boolean;
  roomId?: string;
}

// Messages that will rotate in the marquee
const announcements = ["Seja bem-vindo ao nosso grupo! 🎉", "Respeite todos os membros da comunidade 🤝", "Proximo encontro dia 07/07/2027 ✨", "Divirta-se e faça novas amizades! 💫"];

export function ChatHeader({
  groupName,
  groupImage,
  onlineUsers,
  userStatus,
  onOpenSettings,
  showSettings = false,
  roomId
}: ChatHeaderProps) {
  const navigate = useNavigate();
  const [showMembers, setShowMembers] = useState(false);

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-10">
        <div 
          className="bg-cover bg-center h-40 max-w-4xl mx-auto cursor-pointer" 
          style={{
            backgroundImage: `url(${groupImage || getGroupImage(groupName)})`,
            position: 'relative'
          }}
          onClick={() => roomId && setShowMembers(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-white hover:bg-white/20" 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(-1);
                    }}
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <h2 className="text-xl font-semibold text-white">{groupName}</h2>
                </div>
                {showSettings && onOpenSettings && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-white hover:bg-white/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSettings();
                    }}
                  >
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-dark border-b border-gray-800 overflow-hidden">
          <div className="py-3 px-4 relative overflow-hidden">
            <div className="marquee-container overflow-hidden w-full">
              <div className="sequential-marquee flex">
                {announcements.map((announcement, index) => (
                  <span 
                    key={index} 
                    className="inline-block whitespace-nowrap px-8 sequential-marquee-item"
                  >
                    {announcement}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {roomId && (
        <RoomMembersDialog
          open={showMembers}
          onOpenChange={setShowMembers}
          roomId={roomId}
          roomName={groupName}
        />
      )}
    </>
  );
}

function getGroupImage(groupName: string): string {
  const imageMap: Record<string, string> = {
    "Geral": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
    "Casais Verificados 🔥": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    "Só as Meninas 🎉": "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80",
    "Festas e Recados 🌙": "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80",
    "VIP Lounge ⭐": "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80",
    "Festeiros SP": "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80",
    "Baladas Top": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
    "Rolês Aleatórios": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    "Barzinho": "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80",
    "Festas Temáticas": "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
  };
  return imageMap[groupName] || "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80";
}
