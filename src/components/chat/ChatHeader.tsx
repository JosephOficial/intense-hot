
import { Button } from "@/components/ui/button";
import { ChevronLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

interface ChatHeaderProps {
  groupName: string;
  onlineUsers: Set<string>;
  messageCount: number;
  onClearMessages: () => void;
  avatarUrl?: string | null;
  userStatus?: {
    isTyping?: boolean;
    isRecording?: boolean;
  };
}

// Messages that will rotate in the marquee
const announcements = ["Seja bem-vindo ao nosso grupo! 🎉", "Respeite todos os membros da comunidade 🤝", "Proximo encontro kelly vai dar pra 3 bem safada ✨", "Divirta-se e faça novas amizades! 💫"];

export function ChatHeader({
  groupName,
  onlineUsers,
  avatarUrl,
  userStatus
}: ChatHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-[#2A3942]">
      <div className="flex items-center h-16 px-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-[#E9EDEF] hover:bg-[#374151] mr-3" 
          onClick={() => navigate(-1)}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        
        <div className="flex items-center flex-1">
          <div className="w-10 h-10 bg-[#6B7280] rounded-full flex items-center justify-center mr-3">
            {avatarUrl ? (
              <img src={avatarUrl} alt={groupName} className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <span className="text-[#E9EDEF] font-medium text-sm">
                {groupName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          
          <div className="flex-1">
            <h2 className="text-[#E9EDEF] font-medium text-lg leading-tight">{groupName}</h2>
            <p className="text-[#8696A0] text-sm">
              {userStatus?.isTyping ? "digitando..." : 
               userStatus?.isRecording ? "gravando áudio..." : 
               "online"}
            </p>
          </div>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          className="text-[#E9EDEF] hover:bg-[#374151]"
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
      </div>
    </div>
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
