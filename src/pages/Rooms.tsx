import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { Avatar } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { Check, Clock } from "lucide-react";

const Rooms = () => {
  const navigate = useNavigate();

  const chatRooms = [
    {
      id: "1",
      name: "Cabaré!",
      description: "Maior GRUPO 🔥 LIBERAL do BRASIL",
      image: "/lovable-uploads/5623de5b-bc32-4006-b205-bfbab21f7f40.png",
      lastMessage: "Oi pessoal, alguém online?",
      lastMessageTime: "23:45",
      unreadCount: 3,
      members: 1795,
    },
    {
      id: "2",
      name: "Inimigos do Fim",
      description: "A festa não pode parar",
      image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3",
      lastMessage: "Bora sair hoje?",
      lastMessageTime: "22:30",
      unreadCount: 1,
      members: 499,
    },
    {
      id: "3",
      name: "Lésbicas",
      description: "Encontros e amizades",
      image: "https://images.unsplash.com/photo-1516571748831-5d81767b788d",
      lastMessage: "Alguém vai no evento?",
      lastMessageTime: "21:15",
      unreadCount: 0,
      members: 1948,
    },
    {
      id: "4",
      name: "Poder feminino!",
      description: "Mulheres unidas",
      image: "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4",
      lastMessage: "Ótimo encontro meninas!",
      lastMessageTime: "20:00",
      unreadCount: 0,
      members: 827,
    }
  ];

  const handleGroupClick = (groupId: string) => {
    navigate(`/chat/${groupId}`);
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Grupos" />
      <div className="mt-16">
        <div className="space-y-1">
          {chatRooms.map((room) => (
            <div
              key={room.id}
              onClick={() => handleGroupClick(room.id)}
              className="flex items-center space-x-3 p-4 hover:bg-dark-lighter cursor-pointer transition-colors"
            >
              <Avatar className="h-12 w-12">
                <img src={room.image} alt={room.name} className="object-cover" />
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="text-white font-semibold truncate">{room.name}</h3>
                  <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                    {room.lastMessageTime}
                  </span>
                </div>
                
                <div className="flex justify-between items-start">
                  <p className="text-sm text-gray-400 truncate">
                    {room.lastMessage}
                  </p>
                  <div className="flex items-center ml-2">
                    {room.unreadCount > 0 ? (
                      <span className="bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {room.unreadCount}
                      </span>
                    ) : (
                      <Check className="h-4 w-4 text-chat-active" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Rooms;