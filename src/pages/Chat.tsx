import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { Message } from "@/components/chat/types";
import { BottomNav } from "@/components/BottomNav";
import { chatRooms } from "@/data/RoomData";
import { useDirectMessages } from "@/hooks/chat/useDirectMessages";
import { useMessageSender } from "@/hooks/chat/useMessageSender";

const Chat = () => {
  const [activeTab, setActiveTab] = useState<'groups' | 'direct'>('groups');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const user = useUser();

  const { directMessages } = useDirectMessages(user);
  const { handleSendMessage } = useMessageSender(user);

  // Reorder rooms to put "TODAS AS REGIÕES" first
  const orderedRooms = chatRooms.map(room => ({
    ...room,
    groups: [...room.groups].sort((a, b) => {
      if (a.name.includes("TODAS AS REGIÕES")) return -1;
      if (b.name.includes("TODAS AS REGIÕES")) return 1;
      return 0;
    })
  }));

  const filteredRooms = orderedRooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDirectMessages = directMessages.filter(dm =>
    dm.profile_data.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onSendMessage = (content: string, type: string = 'text') => {
    handleSendMessage(content, type, selectedChat, activeTab);
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <ChatLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        rooms={filteredRooms}
        directMessages={filteredDirectMessages}
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
        onSendMessage={onSendMessage}
        messages={messages}
        currentUser={user}
      />
      <BottomNav />
    </div>
  );
};

export default Chat;