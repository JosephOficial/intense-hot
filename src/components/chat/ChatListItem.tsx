import { cn } from "@/lib/utils";

interface ChatListItemProps {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  isSelected: boolean;
  onClick: () => void;
}

export function ChatListItem({ 
  id, 
  name, 
  avatar, 
  lastMessage, 
  isSelected, 
  onClick 
}: ChatListItemProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "p-3 rounded-lg cursor-pointer transition-colors",
        isSelected ? "bg-[#2A3942]" : "hover:bg-[#202C33]"
      )}
    >
      <div className="flex items-center space-x-3">
        <img
          src={avatar}
          alt={name}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-[#E9EDEF] font-medium truncate">{name}</h4>
          <p className="text-sm text-[#8696A0] truncate">
            {lastMessage || "Nova conversa"}
          </p>
        </div>
      </div>
    </div>
  );
}