import { useState } from "react";
import { Search, MoreVertical, Mic, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

interface ChatLayoutProps {
  children: React.ReactNode;
}

export function ChatLayout({ children }: ChatLayoutProps) {
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');

  const handleSendMessage = () => {
    if (message.trim()) {
      // Implement send message logic here
      setMessage("");
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-[#0E1621]">
      {/* Sidebar */}
      <div className="w-full md:w-[350px] border-r border-[#232E3C] flex flex-col">
        {/* Search Header */}
        <div className="p-3 border-b border-[#232E3C]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6C7883] h-5 w-5" />
            <input
              type="text"
              placeholder="Pesquisar"
              className="w-full bg-[#242F3D] text-white pl-10 pr-4 py-2 rounded-lg placeholder-[#6C7883] focus:outline-none focus:ring-1 focus:ring-[#6C7883]"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex p-2 space-x-2 text-sm text-[#6C7883]">
          <button
            onClick={() => setActiveTab('all')}
            className={cn(
              "px-3 py-1 rounded-lg transition-colors",
              activeTab === 'all' ? "bg-[#2B5278] text-white" : "hover:bg-[#242F3D]"
            )}
          >
            Todas
          </button>
          <button
            onClick={() => setActiveTab('unread')}
            className={cn(
              "px-3 py-1 rounded-lg transition-colors",
              activeTab === 'unread' ? "bg-[#2B5278] text-white" : "hover:bg-[#242F3D]"
            )}
          >
            Não lidas
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>

      {/* Empty State or Chat Window - Only visible on larger screens */}
      <div className="hidden md:flex flex-1 bg-[#0E1621] flex-col">
        {/* Chat Header */}
        <div className="h-16 border-b border-[#232E3C] flex items-center justify-between px-4">
          <div className="flex items-center space-x-3">
            <div className="text-white">
              <h2 className="font-medium">Selecione um chat para começar</h2>
              <p className="text-sm text-[#6C7883]">Nenhuma conversa selecionada</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="text-[#6C7883] hover:text-white">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Messages will be rendered here */}
        </div>

        {/* Message Input */}
        <div className="border-t border-[#232E3C] p-4">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Digite uma mensagem"
              className="flex-1 bg-[#242F3D] text-white px-4 py-2 rounded-lg placeholder-[#6C7883] focus:outline-none focus:ring-1 focus:ring-[#6C7883]"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage();
                }
              }}
            />
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-[#6C7883] hover:text-white"
              onClick={handleSendMessage}
            >
              <Send className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-[#6C7883] hover:text-white"
            >
              <Mic className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}