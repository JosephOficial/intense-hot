import { MessageCircle, Users, Flame } from "lucide-react";

interface GroupCardProps {
  group: {
    id: string;
    name: string;
    members: number;
    image: string;
    isHot?: boolean;
  };
  messageCount: number;
  onClick: () => void;
}

export function GroupCard({ group, messageCount, onClick }: GroupCardProps) {
  return (
    <div 
      onClick={onClick}
      className="relative overflow-hidden rounded-xl cursor-pointer transition-all hover:scale-105"
    >
      <div className="relative aspect-[4/3]">
        <img 
          src={group.image} 
          alt={group.name} 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h3 className="text-lg font-bold mb-1">{group.name}</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1 text-sm">
              <Users className="w-4 h-4" />
              <span>{group.members} participantes</span>
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <MessageCircle className="w-4 h-4" />
              <span>{messageCount}</span>
            </div>
          </div>
        </div>

        {group.isHot && (
          <div className="absolute top-2 right-2">
            <Flame className="h-5 w-5 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}