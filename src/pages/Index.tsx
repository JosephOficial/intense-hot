import { BottomNav } from "@/components/BottomNav";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { Button } from "@/components/ui/button";

const Index = () => {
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
      {/* Hero Section */}
      <div className="bg-hero-pattern p-6 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-4xl font-bold">Bate-papo Brasileiro</h1>
          <p className="mb-6 text-lg">Converse com pessoas de todo o Brasil</p>
          <Button className="bg-white text-primary hover:bg-gray-100">
            Começar Agora
          </Button>
        </div>
      </div>

      {/* Popular Rooms */}
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold text-white">Salas Populares</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularRooms.map((room) => (
            <ChatRoomCard key={room.name} {...room} />
          ))}
        </div>
      </div>

      {/* Premium Banner */}
      <div className="mx-4 my-6 rounded-xl bg-hero-pattern p-6 text-white">
        <h3 className="mb-2 text-xl font-bold">Seja Premium</h3>
        <p className="mb-4">Acesse salas exclusivas e muito mais!</p>
        <Button variant="secondary">Assinar por PIX</Button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Index;