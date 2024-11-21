import { Badge } from "@/components/ui/badge";

interface ChatRoomCardProps {
  name: string;
  description: string;
  image: string;
  activeUsers: number;
  isPremium?: boolean;
}

export function ChatRoomCard({ name, description, image, activeUsers, isPremium }: ChatRoomCardProps) {
  return (
    <div className="chat-room-card">
      <div className="relative z-10 flex items-start space-x-4">
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-full">
          <img src={image} alt={name} className="h-full w-full object-cover" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">{name}</h3>
            {isPremium && (
              <Badge variant="secondary" className="bg-primary text-white">
                Premium
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-400">{description}</p>
          <div className="mt-2 flex items-center text-sm text-gray-400">
            <span className="flex items-center">
              <span className="mr-1.5 h-2 w-2 rounded-full bg-chat-active"></span>
              {activeUsers} online
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}