import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { Message } from "@/components/chat/types";
import { BottomNav } from "@/components/BottomNav";
import { useDirectMessages } from "@/hooks/chat/useDirectMessages";
import { useMessageSender } from "@/hooks/chat/useMessageSender";

const Chat = () => {
  const [activeTab] = useState<'direct'>('direct');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const user = useUser();

  const { directMessages } = useDirectMessages(user);
  const { handleSendMessage } = useMessageSender(user);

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
        onTabChange={() => {}} // No-op since we only have direct messages now
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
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