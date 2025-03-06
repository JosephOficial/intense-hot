
import { useState, useEffect } from "react";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { GroupList } from "./GroupList";
import { RoomVideoModal } from "./RoomVideoModal";

interface RoomListProps {
  rooms: Array<{
    id: string;
    name: string;
    description: string;
    image: string;
    activeUsers: number;
    newMessages: number;
    members: Array<{ avatar: string }>;
    groups: Array<{
      id: string;
      name: string;
      members: number;
      image: string;
      isHot?: boolean;
      description?: string;
    }>;
  }>;
  onGroupClick: (roomId: string, groupId: string, groupName: string) => void;
  groupMessageCounts: Record<string, number>;
}

export function RoomList({ rooms, onGroupClick, groupMessageCounts }: RoomListProps) {
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedRoomData, setSelectedRoomData] = useState<{ id: string; name: string } | null>(null);

  const shouldShowVideo = (roomId: string) => {
    const lastShown = localStorage.getItem(`room-video-${roomId}`);
    if (!lastShown) return true;

    const now = new Date().getTime();
    const lastShownTime = parseInt(lastShown);
    const twelveHours = 12 * 60 * 60 * 1000; // 12 hours in milliseconds

    return now - lastShownTime > twelveHours;
  };

  const handleRoomClick = (roomId: string, roomName: string) => {
    setSelectedRoom(roomId === selectedRoom ? null : roomId);
    
    if (shouldShowVideo(roomId)) {
      setSelectedRoomData({ id: roomId, name: roomName });
      setShowVideoModal(true);
    }
  };

  // Updated group images for VIP style
  const getUpdatedGroupImage = (groupName: string, isHot: boolean) => {
    // Map group names to specific image categories
    if (groupName.includes("FUNK") || groupName.includes("Singles Party")) {
      return "https://images.unsplash.com/photo-1515238152791-8216bfdf89a7?auto=format&fit=crop&w=1400&q=60";
    }
    else if (groupName.includes("TIKTOK") || groupName.includes("Hot Zone")) {
      return "https://images.unsplash.com/photo-1564485377539-4af72d1f6a2f?auto=format&fit=crop&w=1400&q=60";
    }
    else if (groupName.includes("AMADORES") || groupName.includes("After Hours")) {
      return "https://images.unsplash.com/photo-1543059080-f9b1272213d5?auto=format&fit=crop&w=1400&q=60";
    }
    else if (groupName.includes("CORNOS") || groupName.includes("Intense Hot")) {
      return "https://images.unsplash.com/photo-1492724724894-7464c27d0ceb?auto=format&fit=crop&w=1400&q=60";
    }
    
    return "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80";
  };

  // Update group data with appropriate images and names
  const processGroups = (groups: any[]) => {
    return groups.map(group => {
      // Simplify group names for VIP style display
      let simplifiedName = group.name.split(' ')[0];
      if (group.name.includes("Intense Hot")) simplifiedName = "CORNOS";
      else if (group.name.includes("Hot Zone")) simplifiedName = "TIKTOK";
      else if (group.name.includes("Singles Party")) simplifiedName = "FUNK";
      else if (group.name.includes("After Hours")) simplifiedName = "AMADORES";
      else if (group.name.includes("VIP Lounge")) simplifiedName = "PREMIUM";
      
      return {
        ...group,
        name: simplifiedName,
        image: getUpdatedGroupImage(group.name, !!group.isHot)
      };
    });
  };

  return (
    <div className="space-y-6">
      {rooms.map((room) => (
        <div key={room.id} className="space-y-4">
          <div onClick={() => handleRoomClick(room.id, room.name)} className="cursor-pointer">
            <ChatRoomCard {...room} roomId={room.id} />
          </div>
          
          {selectedRoom === room.id && (
            <div className="animate-fade-in p-2 bg-black/20 rounded-xl border border-white/5">
              <GroupList
                groups={processGroups(room.groups)}
                messageCount={groupMessageCounts[room.id] || 0}
                onGroupClick={(groupId) => 
                  onGroupClick(
                    room.id,
                    groupId,
                    room.groups.find(g => g.id === groupId)?.name || ""
                  )
                }
              />
            </div>
          )}
        </div>
      ))}

      {selectedRoomData && (
        <RoomVideoModal
          roomId={selectedRoomData.id}
          roomName={selectedRoomData.name}
          open={showVideoModal}
          onOpenChange={setShowVideoModal}
        />
      )}
    </div>
  );
}
