import { MoreVertical } from "lucide-react";

interface ChatHeaderProps {
  isTyping?: boolean;
}

export function ChatHeader({ isTyping }: ChatHeaderProps) {
  return (
    <div className="h-16 border-b border-[#232E3C] flex items-center justify-between px-4">
      <div className="flex items-center space-x-3">
        <div className="text-white">
          <h2 className="font-medium">Chat selecionado</h2>
          <p className="text-sm text-[#6C7883]">
            {isTyping ? "Digitando..." : "Online"}
          </p>
        </div>
      </div>
      <button className="text-[#6C7883] hover:text-white transition-colors">
        <MoreVertical className="h-5 w-5" />
      </button>
    </div>
  );
}