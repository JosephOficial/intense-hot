import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface RoomListItemProps {
  room: {
    id: string;
    name: string;
    description: string;
    image: string;
    activeUsers: number;
    members: Array<{ avatar: string }>;
    isPremium?: boolean;
  };
  onClick: () => void;
  isSelected: boolean;
}

export function RoomListItem({ room, onClick, isSelected }: RoomListItemProps) {
  return (
    <div 
      onClick={onClick}
      className={`cursor-pointer transition-all duration-200 ${
        isSelected ? 'scale-[0.98]' : 'hover:scale-[1.02]'
      }`}
    >
      <div className="flex gap-4 bg-dark-lighter rounded-xl p-4 relative overflow-hidden">
        <div className="w-32 h-32 relative rounded-lg overflow-hidden flex-shrink-0">
          <img 
            src={room.image} 
            alt={room.name} 
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
        
        <div className="flex-1 relative z-10">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xl font-bold text-white">{room.name}</h3>
              <p className="text-sm text-gray-300">{room.activeUsers} perfis online</p>
            </div>
            {room.isPremium && (
              <Badge variant="secondary" className="bg-primary text-white">
                Premium
              </Badge>
            )}
          </div>

          <p className="text-gray-400 mb-4">{room.description}</p>

          <div className="flex -space-x-2">
            {room.members.slice(0, 6).map((member, index) => (
              <Avatar key={index} className="border-2 border-dark h-8 w-8">
                <img src={member.avatar} alt="member" className="object-cover" />
              </Avatar>
            ))}
            {room.members.length > 6 && (
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dark bg-dark-lighter text-sm text-white">
                +{room.members.length - 6}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}