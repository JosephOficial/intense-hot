import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { PremiumDialog } from "@/components/PremiumDialog";
import { checkSubscriptionStatus } from "@/services/PaymentService";
import { useGroupMessageCounts } from "@/hooks/useGroupMessageCounts";
import { RoomList } from "@/components/rooms/RoomList";

// Dados base das salas - definidos fora do componente para manter referência estável
const BASE_CHAT_ROOMS = [
  {
    id: "1",
    name: "SÃO PAULO",
    description: "Encontre sua companhia",
    image: "https://images.unsplash.com/photo-1554168848-228452c09d60?auto=format&fit=crop&q=80&w=2832",
    activeUsers: 1795,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + 1)
    })),
    groups: [
      { 
        id: "1", 
        name: "GERAL", 
        members: 450,
        image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
        isHot: true 
      },
      { 
        id: "2", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 380,
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
        isHot: true 
      },
      { 
        id: "3", 
        name: "SÓ AS MENINAS 🎉", 
        members: 290,
        image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "4", 
        name: "HOT VIDEOS", 
        members: 375,
        image: "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
      },
    ]
  },
  {
    id: "2",
    name: "RIO DE JANEIRO",
    description: "A festa não pode parar",
    image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&q=80&w=2070",
    activeUsers: 499,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + 8)
    })),
    groups: [
      { 
        id: "6", 
        name: "GERAL", 
        members: 250, 
        lastMessage: "Bora!",
        image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "7", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 180, 
        lastMessage: "Qual a boa?",
        image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "8", 
        name: "SÓ AS MENINAS", 
        members: 220, 
        lastMessage: "To indo",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "9", 
        name: "HOT VIDEOS", 
        members: 190, 
        lastMessage: "Happy hour?",
        image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
      },
    ]
  },
  {
    id: "3",
    name: "MINAS GERAIS",
    description: "Encontros e amizades",
    image: "https://images.unsplash.com/photo-1599768793949-2da217e9f093?auto=format&fit=crop&q=80&w=2070",
    activeUsers: 1948,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + 15)
    })),
    groups: [
      { 
        id: "11", 
        name: "GERAL", 
        members: 420, 
        lastMessage: "Oi meninas!",
        image: "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "12", 
        name: "CASAIS VERIFICADOS ✅", 
        members: 380, 
        lastMessage: "Vamos marcar?",
        image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "13", 
        name: "SÓ AS MENINAS", 
        members: 350, 
        lastMessage: "Próxima parada:",
        image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
      },
      { 
        id: "14", 
        name: "HOT VIDEO", 
        members: 450, 
        lastMessage: "Alguém online?",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
      },
    ]
  }
];

const Rooms = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = useUser();
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<{roomId: string, groupId: string} | null>(null);
  const groupMessageCounts = useGroupMessageCounts();

  // Memoizar chatRooms para manter referência estável dos groups
  const chatRooms = useMemo(() => 
    BASE_CHAT_ROOMS.map(room => ({
      ...room,
      newMessages: groupMessageCounts[room.id] || 0
    })),
    [groupMessageCounts]
  );


  const isPremiumGroup = (groupName: string) => {
    return groupName.includes("HOT") || groupName.includes("VIP");
  };

  const handleGroupClick = async (roomId: string, groupId: string, groupName: string) => {
    if (isPremiumGroup(groupName)) {
      try {
        if (!user) {
          toast({
            title: "Erro",
            description: "Você precisa estar logado para acessar grupos premium",
            variant: "destructive",
          });
          return;
        }

        const subscription = await checkSubscriptionStatus(user.id);
        
        if (subscription) {
          navigate(`/chat/${roomId}/${groupId}`);
        } else {
          setPendingNavigation({ roomId, groupId });
          setShowPremiumDialog(true);
        }
      } catch (error) {
        console.error('Error checking subscription:', error);
        toast({
          title: "Erro",
          description: "Falha ao verificar acesso premium",
          variant: "destructive",
        });
      }
    } else {
      navigate(`/chat/${roomId}/${groupId}`);
    }
  };

  const handlePaymentSuccess = () => {
    if (pendingNavigation) {
      navigate(`/chat/${pendingNavigation.roomId}/${pendingNavigation.groupId}`);
      setPendingNavigation(null);
    }
  };

  const handleReportBug = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // ID do admin para iniciar conversa
    const adminUserId = 'faae6637-7214-4055-8862-aef7dc89c37b';
    navigate(`/direct/${adminUserId}`);
  };

  return (
    <div className="min-h-screen bg-dark flex flex-col">
      <Header title="Salas de Bate-Papo" />
      
      {/* Conteúdo principal das salas */}
      <div className="mt-16 p-4 flex-1">
        <RoomList
          rooms={chatRooms}
          onGroupClick={handleGroupClick}
          groupMessageCounts={groupMessageCounts}
        />
      </div>

      {/* Botão de Reportar Erros - fixo acima do BottomNav */}
      <div className="px-4 pb-20">
        <button
          onClick={(e) => handleReportBug(e)}
          type="button"
          className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 p-[1px] transition-all hover:from-amber-500/20 hover:via-orange-500/20 hover:to-red-500/20"
        >
          <div className="relative flex items-center justify-center gap-3 rounded-xl bg-dark px-6 py-4 transition-all group-hover:bg-dark/80">
            {/* Ícone animado */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-amber-500/20 to-red-500/20 group-hover:from-amber-500/30 group-hover:to-red-500/30 transition-all">
              <span className="text-xl group-hover:animate-bounce">🐛</span>
            </div>
            
            {/* Texto */}
            <div className="flex flex-col items-start">
              <span className="text-sm font-bold bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                REPORTAR ERRO E BUGS
              </span>
              <span className="text-xs text-muted-foreground">
                Nos ajude a melhorar o app
              </span>
            </div>
            
            {/* Seta */}
            <svg 
              className="w-5 h-5 text-orange-400/70 ml-auto transition-transform group-hover:translate-x-1" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>

      <PremiumDialog 
        open={showPremiumDialog} 
        onOpenChange={setShowPremiumDialog}
        onSuccess={handlePaymentSuccess}
      />

      <BottomNav />
    </div>
  );
};

export default Rooms;
