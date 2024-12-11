import { SearchHeader } from "./SearchHeader";
import { ChatTabs } from "./ChatTabs";
import { ChatListItem } from "./ChatListItem";
import { chatRooms } from "@/data/RoomData";

interface ChatSidebarProps {
  activeTab: 'groups' | 'direct';
  onTabChange: (tab: 'groups' | 'direct') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  rooms: typeof chatRooms;
  directMessages: any[];
  selectedChat: string | null;
  onChatSelect: (chatId: string) => void;
}

export function ChatSidebar({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  rooms,
  directMessages,
  selectedChat,
  onChatSelect,
}: ChatSidebarProps) {
  return (
    <div className="w-[350px] border-r border-[#232E3C] flex flex-col">
      <SearchHeader searchQuery={searchQuery} onSearchChange={onSearchChange} />
      <ChatTabs activeTab={activeTab} onTabChange={onTabChange} />
      
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'groups' ? (
          rooms.map(room => (
            <div key={room.id} className="p-4">
              <h3 className="text-white font-semibold mb-2">{room.name}</h3>
              <div className="space-y-2">
                {room.groups.map(group => (
                  <ChatListItem
                    key={group.id}
                    id={group.id}
                    name={group.name}
                    avatar={group.image}
                    lastMessage={`${group.members} membros`}
                    isSelected={selectedChat === group.id}
                    onClick={() => onChatSelect(group.id)}
                  />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="space-y-2 p-4">
            {directMessages.map((dm) => (
              <ChatListItem
                key={dm.id}
                id={dm.id}
                name={dm.profile_data.full_name}
                avatar={dm.profile_data.avatar_url || "/placeholder.svg"}
                lastMessage={dm.content}
                isSelected={selectedChat === dm.id}
                onClick={() => onChatSelect(dm.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}