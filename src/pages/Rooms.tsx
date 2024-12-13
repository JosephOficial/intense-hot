import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Flame, Users, MessageCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { Header } from "@/components/Header";
import { PremiumDialog } from "@/components/PremiumDialog";
import { checkSubscriptionStatus } from "@/services/PaymentService";
import { useGroupMessageCounts } from "@/hooks/useGroupMessageCounts";

// Create a new GroupCard component
const GroupCard = ({ group, onClick, messageCount }: { 
  group: any; 
  onClick: () => void;
  messageCount: number;
}) => {
  return (
    <div 
      onClick={onClick}
      className="relative overflow-hidden rounded-xl cursor-pointer transition-all hover:scale-105"
    >
      <div className="relative aspect-[4/3]">
        <img 
          src={group.image} 
          alt={group.name} 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h3 className="text-lg font-bold mb-1">{group.name}</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1 text-sm">
              <Users className="w-4 h-4" />
              <span>{group.members} participantes</span>
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <MessageCircle className="w-4 h-4" />
              <span>{messageCount}</span>
            </div>
          </div>
        </div>

        {group.isHot && (
          <div className="absolute top-2 right-2">
            <Flame className="h-5 w-5 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
};

const Rooms = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const user = useUser();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<{roomId: string, groupId: string} | null>(null);
  const groupMessageCounts = useGroupMessageCounts();

  const chatRooms = [
    {
      id: "1",
      name: "SÃO PAULO",
      description: "Encontre sua companhia",
      image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png",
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
          lastMessage: "Maior GRUPO 🔥 LIBERAL do BRASIL", 
          image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
          isHot: true 
        },
        { 
          id: "2", 
          name: "Hot Zone 🔥", 
          members: 380, 
          lastMessage: "Zona quente para encontros", 
          image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80",
          isHot: true 
        },
        { 
          id: "3", 
          name: "Singles Party 🎉", 
          members: 290, 
          lastMessage: "Festa dos solteiros", 
          image: "https://images.unsplash.com/photo-1487252665478-c0c7904f3b02?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "4", 
          name: "After Hours 🌙", 
          members: 375, 
          lastMessage: "Diversão após a meia-noite", 
          image: "https://images.unsplash.com/photo-1469041797191-d5978b7c3f87?auto=format&fit=crop&w=800&q=80"
        },
        { 
          id: "5", 
          name: "VIP Lounge ⭐", 
          members: 300, 
          lastMessage: "Área exclusiva", 
          image: "https://images.unsplash.com/photo-1452378174528-4d19a1c77c63?auto=format&fit=crop&w=800&q=80"
        }
      ]
    },
    {
      id: "2",
      name: "RIO DE JANEIRO",
      description: "A festa não pode parar",
      image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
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
      image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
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

  const handleRoomClick = (roomId: string) => {
    setSelectedRoom(roomId === selectedRoom ? null : roomId);
  };

  const isPremiumGroup = (groupName: string) => {
    return groupName.includes("HOT") || groupName.includes("VIP");
  };

  const handleGroupClick = async (roomId: string, groupId: string, groupName: string) => {
    if (isPremiumGroup(groupName)) {
      try {
        if (!user) {
          toast({
            title: "Error",
            description: "You must be logged in to access premium groups",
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
          title: "Error",
          description: "Failed to verify premium access",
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

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Salas de Bate-Papo" />
      <div className="mt-16 p-4">
        <div className="space-y-6">
          {chatRooms.map((room) => (
            <div key={room.id} className="space-y-4">
              <div onClick={() => handleRoomClick(room.id)} className="cursor-pointer">
                <ChatRoomCard {...room} roomId={room.id} />
              </div>
              
              {selectedRoom === room.id && (
                <div className="grid grid-cols-2 gap-4 animate-fade-in">
                  {room.groups.map((group) => (
                    <GroupCard
                      key={group.id}
                      group={group}
                      messageCount={groupMessageCounts[group.id] || 0}
                      onClick={() => handleGroupClick(room.id, group.id, group.name)}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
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
