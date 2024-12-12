import { MoreVertical, Users } from "lucide-react";

interface ChatHeaderProps {
  isTyping?: boolean;
  onlineCount?: number;
  groupName?: string;
}

export function ChatHeader({ isTyping, onlineCount = 0, groupName = "Chat" }: ChatHeaderProps) {
  return (
    <div className="h-16 border-b border-[#232E3C] flex items-center justify-between px-4 bg-dark-lighter">
      <div className="flex items-center space-x-3">
        <div className="text-white">
          <h2 className="font-medium">{groupName}</h2>
          <p className="text-sm text-[#6C7883]">
            {isTyping ? "Digitando..." : `${onlineCount} online`}
          </p>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <button className="text-[#6C7883] hover:text-white transition-colors">
          <Users className="h-5 w-5" />
        </button>
        <button className="text-[#6C7883] hover:text-white transition-colors">
          <MoreVertical className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}