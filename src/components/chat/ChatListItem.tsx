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
        "p-3 rounded-lg cursor-pointer",
        isSelected ? "bg-[#2B5278]" : "hover:bg-[#242F3D]"
      )}
    >
      <div className="flex items-center space-x-3">
        <img
          src={avatar}
          alt={name}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div>
          <h4 className="text-white font-medium">{name}</h4>
          <p className="text-sm text-[#6C7883] truncate">
            {lastMessage || "Nova conversa"}
          </p>
        </div>
      </div>
    </div>
  );
}