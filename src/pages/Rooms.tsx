import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { PremiumDialog } from "@/components/PremiumDialog";
import { checkSubscriptionStatus } from "@/services/PaymentService";
import { useGroupMessageCounts } from "@/hooks/useGroupMessageCounts";
import { RoomList } from "@/components/rooms/RoomList";

const Rooms = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = useUser();
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<{roomId: string, groupId: string} | null>(null);
  const groupMessageCounts = useGroupMessageCounts();

  const chatRooms = [
    {
      id: "1",
      name: "SÃO PAULO",
      description: "Encontre sua companhia",
      image: "https://images.unsplash.com/photo-1554168848-228452c09d60?auto=format&fit=crop&q=80&w=2832",
      activeUsers: 1795,
      newMessages: groupMessageCounts["1"] || 0,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 1)
      })),
      groups: [
        { 
          id: "1", 
          name: "ADMCS'S 🔥 Intense Hot 🔥", 
          members: 450,
          image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
          isHot: true 
        },
        { 
          id: "2", 
          name: "Hot Zone 🔥", 
          members: 380,
          image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
          isHot: true 
        },
        { 
          id: "3", 
          name: "Singles Party 🎉", 
          members: 290,
          image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "4", 
          name: "After Hours 🌙", 
          members: 375,
          image: "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "5", 
          name: "VIP Lounge ⭐", 
          members: 300,
          image: "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80"
        }
      ]
    },
    {
      id: "2",
      name: "RIO DE JANEIRO",
      description: "A festa não pode parar",
      image: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&q=80&w=2070",
      activeUsers: 499,
      newMessages: groupMessageCounts["2"] || 0,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 8)
      })),
      groups: [
        { 
          id: "6", 
          name: "Festeiros SP", 
          members: 250, 
          lastMessage: "Bora!",
          image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "7", 
          name: "Baladas Top", 
          members: 180, 
          lastMessage: "Qual a boa?",
          image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "8", 
          name: "Rolês Aleatórios", 
          members: 220, 
          lastMessage: "To indo",
          image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "9", 
          name: "Barzinho", 
          members: 190, 
          lastMessage: "Happy hour?",
          image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "10", 
          name: "Festas Temáticas", 
          members: 160, 
          lastMessage: "Fantasias!",
          image: "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
        }
      ]
    },
    {
      id: "3",
      name: "MINAS GERAIS",
      description: "Encontros e amizades",
      image: "https://images.unsplash.com/photo-1599768793949-2da217e9f093?auto=format&fit=crop&q=80&w=2070",
      activeUsers: 1948,
      newMessages: groupMessageCounts["3"] || 0,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 15)
      })),
      groups: [
        { 
          id: "11", 
          name: "Encontros", 
          members: 420, 
          lastMessage: "Oi meninas!",
          image: "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "12", 
          name: "Amizades", 
          members: 380, 
          lastMessage: "Vamos marcar?",
          image: "https://images.unsplash.com/photo-1517022812141-c3971b4b1ff2?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "13", 
          name: "Eventos LGBT+", 
          members: 350, 
          lastMessage: "Próxima parada:",
          image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "14", 
          name: "Bate-papo", 
          members: 450, 
          lastMessage: "Alguém online?",
          image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "15", 
          name: "Rolês", 
          members: 348, 
          lastMessage: "Bora sair!",
          image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
        }
      ]
    }
  ];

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
          console.log('Chat functionality has been removed');
          toast({
            title: "Funcionalidade removida",
            description: "O sistema de chat foi removido",
            variant: "destructive",
          });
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
      console.log('Chat functionality has been removed');
      toast({
        title: "Funcionalidade removida", 
        description: "O sistema de chat foi removido",
        variant: "destructive",
      });
    }
  };

  const handlePaymentSuccess = () => {
    console.log('Chat functionality has been removed');
    toast({
      title: "Funcionalidade removida",
      description: "O sistema de chat foi removido",
      variant: "destructive",
    });
    setPendingNavigation(null);
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Salas de Bate-Papo" />
      <div className="mt-16 p-4">
        <RoomList
          rooms={chatRooms}
          onGroupClick={handleGroupClick}
          groupMessageCounts={groupMessageCounts}
        />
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
