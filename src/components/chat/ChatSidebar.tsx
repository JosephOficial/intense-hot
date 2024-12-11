import { SearchHeader } from "./SearchHeader";
import { ChatTabs } from "./ChatTabs";
import { ChatListItem } from "./ChatListItem";

interface ChatSidebarProps {
  activeTab: 'direct' | 'groups';
  onTabChange: (tab: 'direct' | 'groups') => void;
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
    <div className="w-[350px] border-r border-[#232E3C] flex flex-col">
      <SearchHeader searchQuery={searchQuery} onSearchChange={onSearchChange} />
      <ChatTabs activeTab={activeTab} onTabChange={onTabChange} />
      
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-2 p-4">
          {activeTab === 'direct' && directMessages.map((dm) => (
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
      </div>
    </div>
  );
}