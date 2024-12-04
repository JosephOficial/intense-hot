import { MessageCircle, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GroupListProps {
  groups: Array<{
    id: string;
    name: string;
    members: number;
    image: string;
    isHot?: boolean;
  }>;
  messageCount: number;
  onGroupClick: (groupId: string) => void;
}

export function GroupList({ groups, messageCount, onGroupClick }: GroupListProps) {
  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onGroupClick(group.id)}
          className="flex items-center space-x-4 bg-dark-lighter/80 backdrop-blur-sm rounded-xl p-4 cursor-pointer hover:bg-dark-lighter transition-all"
        >
          {/* Imagem de destaque */}
          <div className="relative w-24 h-24 flex-shrink-0">
            <img
              src={group.image}
              alt={group.name}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>

          {/* Informações do grupo */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="text-lg font-semibold text-white truncate">
                {group.name}
              </h3>
              {group.isHot && (
                <Badge variant="secondary" className="bg-primary text-white">
                  Premium
                </Badge>
              )}
            </div>

            <div className="flex items-center space-x-4 mt-2 text-gray-300">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{group.members} membros</span>
              </div>
              <div className="flex items-center space-x-1">
                <MessageCircle className="w-4 h-4" />
                <span>{messageCount} mensagens</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}