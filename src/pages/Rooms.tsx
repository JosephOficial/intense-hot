import { useGroupMessageCounts } from "@/hooks/useGroupMessageCounts";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { PremiumDialog } from "@/components/PremiumDialog";
import { RoomList } from "@/components/rooms/RoomList";
import { VideoTutorial } from "@/components/rooms/VideoTutorial";
import { usePremiumAccess } from "@/hooks/usePremiumAccess";
import { chatRooms } from "@/data/RoomData";

const Rooms = () => {
  const groupMessageCounts = useGroupMessageCounts();
  const { 
    showPremiumDialog, 
    setShowPremiumDialog, 
    handleGroupAccess, 
    handlePaymentSuccess 
  } = usePremiumAccess();

  const roomsWithMessages = chatRooms.map(room => ({
    ...room,
    newMessages: groupMessageCounts[room.id] || 0,
    members: Array(7).fill({ avatar: "https://i.pravatar.cc/150?img=" }).map((m, i) => ({
      avatar: m.avatar + (i + (room.id === "1" ? 1 : room.id === "2" ? 8 : 15))
    }))
  }));

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Salas de Bate-Papo" />
      <div className="mt-16 p-4">
        <RoomList
          rooms={roomsWithMessages}
          onGroupClick={handleGroupAccess}
          groupMessageCounts={groupMessageCounts}
        />
      </div>

      <VideoTutorial />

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