import React, { useState, useEffect, useRef } from "react";
import { Message } from "./types";
import { MessageList } from "./MessageList";
import { User } from "@supabase/supabase-js";
import { ChatSidebar } from "./ChatSidebar";
import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";

interface ChatLayoutProps {
  activeTab: 'direct';
  onTabChange: (tab: 'direct') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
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
  directMessages,
  selectedChat,
  onChatSelect,
  onSendMessage,
  messages,
  currentUser
}: ChatLayoutProps) {
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (messageInput.trim()) {
      onSendMessage(messageInput);
      setMessageInput("");
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-[#111B21]">
      <ChatSidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        directMessages={directMessages}
        selectedChat={selectedChat}
        onChatSelect={onChatSelect}
      />

      <div className="flex-1 flex flex-col bg-[#222E35]">
        {selectedChat ? (
          <>
            <ChatHeader />
            <div 
              className="flex-1 overflow-y-auto p-4"
              style={{
                backgroundColor: "#222E35",
                backgroundImage: "radial-gradient(circle at center, #374045 2px, transparent 2px)",
                backgroundSize: "20px 20px"
              }}
            >
              <div className="max-w-4xl mx-auto">
                <MessageList
                  messages={messages}
                  userId={currentUser?.id}
                  onReply={() => {}}
                />
                <div ref={messagesEndRef} />
              </div>
            </div>
            <div className="bg-[#222E35] border-t border-[#374045]">
              <div className="max-w-4xl mx-auto">
                <MessageInput
                  messageInput={messageInput}
                  setMessageInput={setMessageInput}
                  handleSend={handleSend}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[#8696A0]">
            Selecione um chat para começar
          </div>
        )}
      </div>
    </div>
  );
}