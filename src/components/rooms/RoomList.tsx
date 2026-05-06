import { useState } from "react";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { GroupList } from "./GroupList";
import { RoomVideoModal } from "./RoomVideoModal";
import { PlayCircle } from "lucide-react";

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
    // Bloqueio permanente "Não mostrar mais"
    if (localStorage.getItem(`room-video-hide-${roomId}`) === "1") return false;

    const lastShown = localStorage.getItem(`room-video-${roomId}`);
    if (!lastShown) return true;

    const twelveHours = 12 * 60 * 60 * 1000;
    return Date.now() - parseInt(lastShown) > twelveHours;
  };

  const openVideo = (roomId: string, roomName: string) => {
    // Limpa bloqueio permanente quando o usuário pede explicitamente
    localStorage.removeItem(`room-video-hide-${roomId}`);
    localStorage.removeItem(`room-video-${roomId}`);
    setSelectedRoomData({ id: roomId, name: roomName });
    setShowVideoModal(true);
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
          <div className="relative">
            <div onClick={() => handleRoomClick(room.id, room.name)} className="cursor-pointer">
              <ChatRoomCard {...room} roomId={room.id} />
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openVideo(room.id, room.name);
              }}
              aria-label="Ver vídeo de demonstração"
              className="absolute top-3 right-3 z-20 bg-black/50 hover:bg-black/70 backdrop-blur-md text-white rounded-full p-1.5 transition"
            >
              <PlayCircle className="w-5 h-5" />
            </button>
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
