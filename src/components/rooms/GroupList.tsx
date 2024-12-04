import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GroupListProps {
  groups: Array<{
    id: string;
    name: string;
    members: number;
    image: string;
    isHot?: boolean;
    description?: string;
  }>;
  messageCount: number;
  onGroupClick: (groupId: string) => void;
}

export function GroupList({ groups, onGroupClick }: GroupListProps) {
  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onGroupClick(group.id)}
          className="relative overflow-hidden rounded-lg cursor-pointer transition-all hover:scale-[1.02] duration-300"
        >
          {/* Background Image */}
          <div className="relative h-[120px] w-full">
            <img
              src={group.image}
              alt={group.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          </div>

          {/* Content Overlay */}
          <div className="absolute inset-0 p-3 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              {group.isHot && (
                <Badge variant="secondary" className="bg-primary text-white text-xs">
                  Premium
                </Badge>
              )}
              {/* Price tag - only show for premium groups */}
              {group.isHot && (
                <span className="text-white text-xs font-semibold bg-black/50 px-2 py-1 rounded">
                  R$ {group.name.includes('HOT') ? '49,90' : '29,90'}/mês
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white line-clamp-1">
                {group.name}
              </h3>
              
              <p className="text-xs text-gray-200 line-clamp-2">
                {group.description || "Grupo exclusivo para usuários verificados"}
              </p>

              <div className="flex items-center space-x-1 text-gray-300">
                <Users className="w-3 h-3" />
                <span className="text-xs">{group.members} online</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}