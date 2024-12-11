import { useState } from "react";
import { Message } from "./types";
import { MessageList } from "./MessageList";
import { User } from "@supabase/supabase-js";
import { chatRooms } from "@/data/RoomData";
import { ChatSidebar } from "./ChatSidebar";
import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";

interface ChatLayoutProps {
  activeTab: 'groups' | 'direct';
  onTabChange: (tab: 'groups' | 'direct') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  rooms: typeof chatRooms;
  directMessages: any[];
  selectedChat: string | null;
  onChatSelect: (chatId: string) => void;
  onSendMessage: (content: string, type?: string) => void;
  messages: Message[];
  currentUser: User | null;
}

export function ChatLayout({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  rooms,
  directMessages,
  selectedChat,
  onChatSelect,
  onSendMessage,
  messages,
  currentUser
}: ChatLayoutProps) {
  const [messageInput, setMessageInput] = useState("");

  const handleSend = () => {
    if (messageInput.trim()) {
      onSendMessage(messageInput);
      setMessageInput("");
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-[#0E1621]">
      <ChatSidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        rooms={rooms}
        directMessages={directMessages}
        selectedChat={selectedChat}
        onChatSelect={onChatSelect}
      />

      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            <ChatHeader />
            <div className="flex-1 overflow-y-auto p-4">
              <MessageList
                messages={messages}
                userId={currentUser?.id}
                onReply={() => {}}
              />
            </div>
            <MessageInput
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              handleSend={handleSend}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[#6C7883]">
            Selecione um chat para começar
          </div>
        )}
      </div>
    </div>
  );
}