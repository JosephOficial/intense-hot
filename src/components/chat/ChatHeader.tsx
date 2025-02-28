
import { Button } from "@/components/ui/button";
import { ChevronLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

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
const announcements = ["Seja bem-vindo ao nosso grupo! 🎉", "Respeite todos os membros da comunidade 🤝", "Vamos dar para 3 no proximo encontro Kelly 😈", "Divirta-se e faça novas amizades! 💫"];

export function ChatHeader({
  groupName,
  onlineUsers,
  userStatus
}: ChatHeaderProps) {
  const navigate = useNavigate();
  const [marqueeText, setMarqueeText] = useState("");
  const marqueeRef = useRef<HTMLDivElement>(null);

  // Set up sequential marquee effect
  useEffect(() => {
    let currentIndex = 0;
    let timeout: NodeJS.Timeout;

    const updateMarquee = () => {
      setMarqueeText(announcements[currentIndex]);
      currentIndex = (currentIndex + 1) % announcements.length;
      
      // Reset position of the marquee element when changing text
      if (marqueeRef.current) {
        marqueeRef.current.style.transform = 'translateX(100%)';
        void marqueeRef.current.offsetWidth; // Force reflow
        marqueeRef.current.style.transform = 'translateX(-100%)';
        marqueeRef.current.style.transition = 'transform 15s linear';
      }

      // Schedule the next announcement with a delay
      timeout = setTimeout(updateMarquee, 15000); // 15 seconds for each announcement
    };

    // Start the marquee
    updateMarquee();

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  return <div className="fixed top-0 left-0 right-0 z-10">
      <div className="bg-cover bg-center h-40 max-w-4xl mx-auto" style={{
      backgroundImage: `url(${getGroupImage(groupName)})`,
      position: 'relative'
    }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => navigate(-1)}>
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
      
      <div className="bg-dark border-b border-gray-800 overflow-hidden">
        <div className="py-3 px-4 relative overflow-hidden">
          <div 
            ref={marqueeRef}
            className="whitespace-nowrap absolute" 
            style={{
              transform: 'translateX(100%)',
              transition: 'transform 15s linear'
            }}
          >
            {marqueeText}
          </div>
        </div>
      </div>
    </div>;
}

function getGroupImage(groupName: string): string {
  const imageMap: Record<string, string> = {
    "Geral": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
    "Casais Verificados 🔰": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    "Só as Meninas": "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80",
    "Recados e Festas 🌙": "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80",
    "VIP Lounge ⭐": "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80",
    "Festeiros SP": "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80",
    "Baladas Top": "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
    "Rolês Aleatórios": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
    "Barzinho": "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80",
    "Festas Temáticas": "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
  };
  return imageMap[groupName] || "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80";
}
