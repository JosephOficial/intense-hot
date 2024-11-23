import { BottomNav } from "@/components/BottomNav";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { Header } from "@/components/Header";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flame } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Rooms = () => {
  const navigate = useNavigate();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<{roomId: string, groupId: string} | null>(null);

  const chatRooms = [
    {
      id: "1",
      name: "Cabaré!",
      description: "Encontre sua companhia",
      image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png",
      activeUsers: 1795,
      newMessages: 99,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 1)
      })),
      groups: [
        { 
          id: "1", 
          name: "ADMCS'S 🔥 Intense Hot 🔥", 
          members: 450, 
          lastMessage: "Maior GRUPO 🔥 LIBERAL do BRASIL", 
          image: "/lovable-uploads/0171a9bf-3a05-4a62-8e57-7e4804179a94.png",
          isHot: true 
        },
        { 
          id: "2", 
          name: "Hot Zone 🔥", 
          members: 380, 
          lastMessage: "Zona quente para encontros", 
          image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png",
          isHot: true 
        },
        { 
          id: "3", 
          name: "Singles Party 🎉", 
          members: 290, 
          lastMessage: "Festa dos solteiros", 
          image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png" 
        },
        { 
          id: "4", 
          name: "After Hours 🌙", 
          members: 375, 
          lastMessage: "Diversão após a meia-noite", 
          image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png" 
        },
        { 
          id: "5", 
          name: "VIP Lounge ⭐", 
          members: 300, 
          lastMessage: "Área exclusiva", 
          image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png" 
        }
      ]
    },
    {
      id: "2",
      name: "Inimigos do Fim",
      description: "A festa não pode parar",
      image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
      activeUsers: 499,
      newMessages: 99,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 8)
      })),
      groups: [
        { id: "6", name: "Festeiros SP", members: 250, lastMessage: "Bora!" },
        { id: "7", name: "Baladas Top", members: 180, lastMessage: "Qual a boa?" },
        { id: "8", name: "Rolês Aleatórios", members: 220, lastMessage: "To indo" },
        { id: "9", name: "Barzinho", members: 190, lastMessage: "Happy hour?" },
        { id: "10", name: "Festas Temáticas", members: 160, lastMessage: "Fantasias!" }
      ]
    },
    {
      id: "3",
      name: "Lésbicas",
      description: "Encontros e amizades",
      image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
      activeUsers: 1948,
      newMessages: 99,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 15)
      })),
      groups: [
        { id: "11", name: "Encontros", members: 420, lastMessage: "Oi meninas!" },
        { id: "12", name: "Amizades", members: 380, lastMessage: "Vamos marcar?" },
        { id: "13", name: "Eventos LGBT+", members: 350, lastMessage: "Próxima parada:" },
        { id: "14", name: "Bate-papo", members: 450, lastMessage: "Alguém online?" },
        { id: "15", name: "Rolês", members: 348, lastMessage: "Bora sair!" }
      ]
    },
    {
      id: "4",
      name: "Poder feminino!",
      description: "Mulheres unidas",
      image: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
      activeUsers: 827,
      newMessages: 99,
      members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
        avatar: m.avatar + (i + 22)
      })),
      groups: [
        { id: "16", name: "Girl Power", members: 280, lastMessage: "Unidas!" },
        { id: "17", name: "Empreendedoras", members: 190, lastMessage: "Networking" },
        { id: "18", name: "Lifestyle", members: 150, lastMessage: "Dicas:" },
        { id: "19", name: "Dicas & Apoio", members: 120, lastMessage: "Ajuda:" },
        { id: "20", name: "Eventos", members: 87, lastMessage: "Próximo encontro:" }
      ]
    }
  ];

  const handleRoomClick = (roomId: string) => {
    setSelectedRoom(roomId === selectedRoom ? null : roomId);
  };

  const isPremiumGroup = (groupName: string) => {
    return groupName === "HOT ZONE 🔥" || groupName === "VIP Lounge ⭐";
  };

  const handleGroupClick = (roomId: string, groupId: string, groupName: string) => {
    if (isPremiumGroup(groupName)) {
      setShowPremiumDialog(true);
      setPendingNavigation({ roomId, groupId });
    } else {
      navigate(`/chat/${roomId}/${groupId}`);
    }
  };

  const handlePremiumPurchase = () => {
    // Aqui você implementaria a lógica de pagamento
    console.log("Implementar integração com pagamento");
    setShowPremiumDialog(false);
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Salas de Bate-Papo" />
      <div className="mt-16 p-4">
        <div className="space-y-4">
          {chatRooms.map((room) => (
            <div key={room.id} className="space-y-2">
              <div onClick={() => handleRoomClick(room.id)} className="cursor-pointer">
                <ChatRoomCard {...room} />
              </div>
              
              {selectedRoom === room.id && (
                <div className="ml-4 animate-fade-in space-y-2">
                  {room.groups.map((group) => (
                    <div
                      key={group.id}
                      onClick={() => handleGroupClick(room.id, group.id, group.name)}
                      className="flex cursor-pointer items-center space-x-4 rounded-lg bg-dark-lighter p-3 hover:bg-gray-800 transition-colors relative overflow-hidden"
                    >
                      <div className="h-12 w-12 rounded-lg overflow-hidden">
                        <img 
                          src={group.image} 
                          alt={group.name} 
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-white font-medium">{group.name}</h4>
                          {group.isHot && (
                            <Flame className="h-4 w-4 text-primary" />
                          )}
                        </div>
                        <p className="text-sm text-gray-400">{group.lastMessage}</p>
                      </div>
                      <span className="text-sm text-gray-400">{group.members} membros</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <AlertDialog open={showPremiumDialog} onOpenChange={setShowPremiumDialog}>
        <AlertDialogContent className="bg-dark border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold text-white">
              Grupo Premium 🌟
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-300 space-y-4">
              <p className="text-lg">
                Este é um grupo exclusivo para membros premium!
              </p>
              <p>
                Por apenas R$ 9,00, você terá acesso a:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>Conteúdo exclusivo</li>
                <li>Grupos VIP</li>
                <li>Recursos especiais</li>
                <li>Suporte prioritário</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-800 text-white hover:bg-gray-700">
              Agora não
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handlePremiumPurchase}
              className="bg-primary text-white hover:bg-primary/90"
            >
              Assinar por R$ 9,00
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav />
    </div>
  );
};

export default Rooms;