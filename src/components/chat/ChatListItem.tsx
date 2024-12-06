import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Flame } from "lucide-react";

interface ChatListItemProps {
  name: string;
  lastMessage: string;
  timestamp: string;
  avatar?: string;
  isActive?: boolean;
  isIntense?: boolean;
  unreadCount?: number;
}

export function ChatListItem({
  name,
  lastMessage,
  timestamp,
  avatar,
  isActive = false,
  isIntense = false,
  unreadCount
}: ChatListItemProps) {
  return (
    <div
      className={cn(
        "flex items-center space-x-3 px-3 py-2 cursor-pointer transition-colors",
        isActive ? "bg-[#2B5278]" : "hover:bg-[#242F3D]"
      )}
    >
      <Avatar className="h-12 w-12">
        <AvatarImage src={avatar} />
        <AvatarFallback>{name[0]}</AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <h3 className="text-white font-medium truncate">{name}</h3>
            {isIntense && (
              <Flame className="h-4 w-4 text-orange-500" />
            )}
          </div>
          <span className="text-xs text-[#6C7883]">
            {formatDistanceToNow(new Date(timestamp), {
              addSuffix: true,
              locale: ptBR
            })}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <p className="text-sm text-[#6C7883] truncate">{lastMessage}</p>
          {unreadCount && unreadCount > 0 && (
            <span className="ml-2 bg-[#2B5278] text-white text-xs px-2 py-1 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}