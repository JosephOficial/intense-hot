import { ChatTabs } from "./ChatTabs";
import { ChatListItem } from "./ChatListItem";
import { SearchHeader } from "./SearchHeader";

interface ChatSidebarProps {
  activeTab: 'direct';
  onTabChange: (tab: 'direct') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  directMessages: any[];
  selectedChat: string | null;
  onChatSelect: (chatId: string) => void;
}

export function ChatSidebar({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  directMessages,
  selectedChat,
  onChatSelect,
}: ChatSidebarProps) {
  return (
    <div className="w-80 border-r border-[#374045] flex flex-col bg-[#111B21]">
      <SearchHeader 
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />
      
      <ChatTabs activeTab={activeTab} onTabChange={onTabChange} />
      
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-3">
          {directMessages.map((dm) => (
            <ChatListItem
              key={dm.id}
              id={dm.id}
              name={dm.profile_data.full_name}
              avatar={dm.profile_data.avatar_url}
              lastMessage={dm.last_message}
              isSelected={selectedChat === dm.id}
              onClick={() => onChatSelect(dm.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}