import { BottomNav } from "@/components/BottomNav";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Rooms = () => {
  const navigate = useNavigate();
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  const chatRooms = [
    {
      id: "1",
      name: "Festas SP",
      description: "Encontre as melhores festas de São Paulo",
      image: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
      activeUsers: 234,
      isPremium: true,
      groups: [
        { id: "1", name: "Baladas Centro", members: 150 },
        { id: "2", name: "Festas Vila Madalena", members: 120 },
        { id: "3", name: "Eventos Zona Sul", members: 180 },
        { id: "4", name: "Shows ao Vivo", members: 200 },
        { id: "5", name: "After Party", members: 90 }
      ]
    },
    {
      id: "2",
      name: "Bate-papo Rio",
      description: "Converse com cariocas",
      image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
      activeUsers: 189,
      groups: [
        { id: "6", name: "Zona Sul RJ", members: 145 },
        { id: "7", name: "Copacabana", members: 167 },
        { id: "8", name: "Barra da Tijuca", members: 134 },
        { id: "9", name: "Centro RJ", members: 156 },
        { id: "10", name: "Niterói", members: 123 }
      ]
    },
    {
      id: "3",
      name: "Solteiros BH",
      description: "Para solteiros de BH e região",
      image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5",
      activeUsers: 145,
      groups: [
        { id: "11", name: "20-30 Anos", members: 178 },
        { id: "12", name: "30-40 Anos", members: 145 },
        { id: "13", name: "Encontros Savassi", members: 167 },
        { id: "14", name: "Happy Hour", members: 189 },
        { id: "15", name: "Eventos Singles", members: 134 }
      ]
    },
    {
      id: "4",
      name: "Gamers Brasil",
      description: "Comunidade de jogadores brasileiros",
      image: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
      activeUsers: 312,
      groups: [
        { id: "16", name: "PC Gaming", members: 200 },
        { id: "17", name: "PlayStation", members: 180 },
        { id: "18", name: "Xbox", members: 160 },
        { id: "19", name: "Nintendo", members: 150 },
        { id: "20", name: "Mobile Games", members: 220 }
      ]
    }
  ];

  const handleRoomClick = (roomId: string) => {
    setSelectedRoom(roomId === selectedRoom ? null : roomId);
  };

  const handleGroupClick = (roomId: string, groupId: string) => {
    navigate(`/chat/${roomId}/${groupId}`);
  };

  return (
    <div className="min-h-screen pb-16">
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold text-white">Salas Disponíveis</h2>
        <div className="space-y-4">
          {chatRooms.map((room) => (
            <div key={room.id} className="space-y-2">
              <div onClick={() => handleRoomClick(room.id)} className="cursor-pointer">
                <ChatRoomCard {...room} />
              </div>
              
              {selectedRoom === room.id && (
                <div className="ml-4 space-y-2 rounded-lg bg-dark-lighter p-4">
                  <h3 className="mb-2 text-lg font-semibold text-white">Grupos</h3>
                  {room.groups.map((group) => (
                    <Button
                      key={group.id}
                      variant="secondary"
                      className="w-full justify-between"
                      onClick={() => handleGroupClick(room.id, group.id)}
                    >
                      <span>{group.name}</span>
                      <span className="text-sm text-gray-400">{group.members} membros</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Rooms;