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
  const [selectedRoom, setSelectedRoom] = useState<string | null>(() => {
    try {
      return localStorage.getItem('rooms:selected-room');
    } catch {
      return null;
    }
  });
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedRoomData, setSelectedRoomData] = useState<{ id: string; name: string } | null>(null);

  const shouldShowVideo = (roomId: string) => {
    const now = Date.now();

    // Bloqueio "1 semana" (timestamp futuro até quando NÃO mostrar)
    const weekUntil = localStorage.getItem(`room-video-week-${roomId}`);
    if (weekUntil && now < parseInt(weekUntil)) return false;

    const lastShown = localStorage.getItem(`room-video-${roomId}`);
    if (!lastShown) return true;

    const twelveHours = 12 * 60 * 60 * 1000;
    return now - parseInt(lastShown) > twelveHours;
  };

  const handleRoomClick = (roomId: string, roomName: string) => {
    const newSelected = roomId === selectedRoom ? null : roomId;
    setSelectedRoom(newSelected);
    try {
      if (newSelected) {
        localStorage.setItem('rooms:selected-room', newSelected);
      } else {
        localStorage.removeItem('rooms:selected-room');
      }
    } catch {}

    
    if (shouldShowVideo(roomId)) {
      setSelectedRoomData({ id: roomId, name: roomName });
      setShowVideoModal(true);
    }
  };

  return (
    <div className="space-y-6">
      {rooms.map((room) => (
        <div key={room.id} className="space-y-4">
          <div onClick={() => handleRoomClick(room.id, room.name)} className="cursor-pointer">
            <ChatRoomCard {...room} roomId={room.id} />
          </div>
          
          {selectedRoom === room.id && (
            <div className="animate-fade-in px-4">
              <GroupList
                roomId={room.id}
                groups={room.groups}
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