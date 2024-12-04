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
    <div className="space-y-4">
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onGroupClick(group.id)}
          className="relative overflow-hidden rounded-xl cursor-pointer transition-all hover:scale-[1.02] duration-300"
        >
          {/* Background Image */}
          <div className="relative h-[160px] w-full">
            <img
              src={group.image}
              alt={group.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          </div>

          {/* Content Overlay */}
          <div className="absolute inset-0 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              {group.isHot && (
                <Badge variant="secondary" className="bg-primary text-white">
                  Premium
                </Badge>
              )}
              {/* Price tag - only show for premium groups */}
              {group.isHot && (
                <span className="text-white font-semibold bg-black/50 px-2 py-1 rounded">
                  R$ {group.name.includes('HOT') ? '49,90' : '29,90'}/mês
                </span>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">
                {group.name}
              </h3>
              
              <p className="text-sm text-gray-200">
                {group.description || "Grupo exclusivo para usuários verificados"}
              </p>

              <div className="flex items-center space-x-2 text-gray-300">
                <Users className="w-4 h-4" />
                <span className="text-sm">{group.members} online</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}