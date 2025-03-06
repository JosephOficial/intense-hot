
import { Button } from "@/components/ui/button";
import { ChevronLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";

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
  userStatus
}: ChatHeaderProps) {
  const navigate = useNavigate();
  
  // Simplified group name for VIP style display
  let displayName = groupName;
  if (groupName.includes("Intense Hot")) displayName = "CORNOS";
  else if (groupName.includes("Hot Zone")) displayName = "TIKTOK";
  else if (groupName.includes("Singles Party")) displayName = "FUNK";
  else if (groupName.includes("After Hours")) displayName = "AMADORES";
  else if (groupName.includes("VIP Lounge")) displayName = "PREMIUM";

  return <div className="fixed top-0 left-0 right-0 z-10">
      <div className="bg-cover bg-center h-40 max-w-4xl mx-auto" style={{
      backgroundImage: `url(${getGroupImage(groupName)})`,
      position: 'relative'
    }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 to-black/50">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => navigate(-1)}>
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <div className="flex flex-col">
                  <h2 className="text-2xl font-mono font-semibold tracking-wider text-white uppercase">VIP</h2>
                  <h2 className="text-2xl font-mono font-semibold tracking-wider text-white uppercase">{displayName.split(' ')[0]}</h2>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <MoreVertical className="h-5 w-5" />
              </Button>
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
    </div>;
}

function getGroupImage(groupName: string): string {
  // Use same mapping logic for consistent images
  if (groupName.includes("FUNK") || groupName.includes("Singles Party")) {
    return "https://images.unsplash.com/photo-1515238152791-8216bfdf89a7?auto=format&fit=crop&w=1400&q=60";
  }
  else if (groupName.includes("TIKTOK") || groupName.includes("Hot Zone")) {
    return "https://images.unsplash.com/photo-1564485377539-4af72d1f6a2f?auto=format&fit=crop&w=1400&q=60";
  }
  else if (groupName.includes("AMADORES") || groupName.includes("After Hours")) {
    return "https://images.unsplash.com/photo-1543059080-f9b1272213d5?auto=format&fit=crop&w=1400&q=60";
  }
  else if (groupName.includes("CORNOS") || groupName.includes("Intense Hot")) {
    return "https://images.unsplash.com/photo-1492724724894-7464c27d0ceb?auto=format&fit=crop&w=1400&q=60";
  }
  
  // Default image for other groups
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
