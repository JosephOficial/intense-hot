import { useState } from "react";
import { Search, MoreVertical, Mic, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { MessageList } from "./MessageList";
import { User } from "@supabase/supabase-js";
import { chatRooms } from "@/data/RoomData";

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
      {/* Sidebar */}
      <div className="w-[350px] border-r border-[#232E3C] flex flex-col">
        {/* Search Header */}
        <div className="p-3 border-b border-[#232E3C]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6C7883] h-5 w-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Pesquisar"
              className="w-full bg-[#242F3D] text-white pl-10 pr-4 py-2 rounded-lg placeholder-[#6C7883] focus:outline-none focus:ring-1 focus:ring-[#6C7883]"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-2 space-x-2 text-sm text-[#6C7883]">
          <button
            onClick={() => onTabChange('groups')}
            className={cn(
              "px-3 py-1 rounded-lg transition-colors",
              activeTab === 'groups' ? "bg-[#2B5278] text-white" : "hover:bg-[#242F3D]"
            )}
          >
            Grupos
          </button>
          <button
            onClick={() => onTabChange('direct')}
            className={cn(
              "px-3 py-1 rounded-lg transition-colors",
              activeTab === 'direct' ? "bg-[#2B5278] text-white" : "hover:bg-[#242F3D]"
            )}
          >
            Diretas
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'groups' ? (
            rooms.map(room => (
              <div key={room.id} className="p-4">
                <h3 className="text-white font-semibold mb-2">{room.name}</h3>
                <div className="space-y-2">
                  {room.groups.map(group => (
                    <div
                      key={group.id}
                      onClick={() => onChatSelect(group.id)}
                      className={cn(
                        "p-3 rounded-lg cursor-pointer",
                        selectedChat === group.id ? "bg-[#2B5278]" : "hover:bg-[#242F3D]"
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={group.image}
                          alt={group.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <h4 className="text-white font-medium">{group.name}</h4>
                          <p className="text-sm text-[#6C7883]">
                            {group.members} membros
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="space-y-2 p-4">
              {directMessages.map((dm) => (
                <div
                  key={dm.id}
                  onClick={() => onChatSelect(dm.id)}
                  className={cn(
                    "p-3 rounded-lg cursor-pointer",
                    selectedChat === dm.id ? "bg-[#2B5278]" : "hover:bg-[#242F3D]"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={dm.profile_data.avatar_url || "/placeholder.svg"}
                      alt={dm.profile_data.full_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="text-white font-medium">
                        {dm.profile_data.full_name}
                      </h4>
                      <p className="text-sm text-[#6C7883] truncate">
                        {dm.content || "Nova conversa"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-[#232E3C] flex items-center justify-between px-4">
              <div className="flex items-center space-x-3">
                <div className="text-white">
                  <h2 className="font-medium">Chat selecionado</h2>
                  <p className="text-sm text-[#6C7883]">Online</p>
                </div>
              </div>
              <button className="text-[#6C7883] hover:text-white transition-colors">
                <MoreVertical className="h-5 w-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4">
              <MessageList
                messages={messages}
                userId={currentUser?.id}
                onReply={() => {}}
              />
            </div>

            {/* Message Input */}
            <div className="border-t border-[#232E3C] p-4">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Digite uma mensagem"
                  className="flex-1 bg-[#242F3D] text-white px-4 py-2 rounded-lg placeholder-[#6C7883] focus:outline-none focus:ring-1 focus:ring-[#6C7883]"
                />
                <button
                  onClick={handleSend}
                  className="text-[#6C7883] hover:text-white transition-colors"
                >
                  <Send className="h-5 w-5" />
                </button>
                <button className="text-[#6C7883] hover:text-white transition-colors">
                  <Mic className="h-5 w-5" />
                </button>
              </div>
            </div>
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