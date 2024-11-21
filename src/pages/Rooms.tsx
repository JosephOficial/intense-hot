import { BottomNav } from "@/components/BottomNav";
import { ChatRoomCard } from "@/components/ChatRoomCard";

const Rooms = () => {
  const popularRooms = [
    {
      name: "Festas SP",
      description: "Encontre as melhores festas de São Paulo",
      image: "/placeholder.svg",
      activeUsers: 234,
      isPremium: true,
    },
    {
      name: "Bate-papo Rio",
      description: "Converse com cariocas",
      image: "/placeholder.svg",
      activeUsers: 189,
    },
    {
      name: "Solteiros BH",
      description: "Para solteiros de BH e região",
      image: "/placeholder.svg",
      activeUsers: 145,
    },
  ];

  return (
    <div className="min-h-screen pb-16">
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold text-white">Salas Disponíveis</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularRooms.map((room) => (
            <ChatRoomCard key={room.name} {...room} />
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Rooms;