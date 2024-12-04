import { useState } from "react";
import { ChatRoomCard } from "@/components/ChatRoomCard";
import { GroupList } from "./GroupList";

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

  const handleRoomClick = (roomId: string) => {
    setSelectedRoom(roomId === selectedRoom ? null : roomId);
  };

  return (
    <div className="space-y-6">
      {rooms.map((room) => (
        <div key={room.id} className="space-y-4">
          <div onClick={() => handleRoomClick(room.id)} className="cursor-pointer">
            <ChatRoomCard 
              {...room} 
              roomId={room.id} 
              isSelected={selectedRoom === room.id}
            />
          </div>
          
          {selectedRoom === room.id && (
            <div className="animate-fade-in px-4">
              <GroupList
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
    </div>
  );
}