import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { UserRoomsList } from "@/components/rooms/UserRoomsList";

const MyRooms = () => {
  return (
    <div className="min-h-screen bg-dark">
      <Header title="Minhas Salas" />
      <main className="container mx-auto px-4 py-8 space-y-8 pt-20 pb-20">
        <UserRoomsList />
      </main>
      <BottomNav />
    </div>
  );
};

export default MyRooms;