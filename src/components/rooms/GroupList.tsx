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
          className="relative overflow-hidden rounded-lg cursor-pointer transition-all hover:bg-gray-800/50 border-2 border-primary"
        >
          {/* Background Image */}
          <div className="relative h-[72px] w-full flex items-center">
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1605810230434-7631ac76ec81"
                alt={group.name}
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/30" />
            </div>
            
            {/* Content */}
            <div className="relative z-10 flex-1 px-4">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-white line-clamp-1">
                      {group.name}
                    </h3>
                    {group.isHot && (
                      <Badge variant="secondary" className="bg-primary text-[10px] py-0 px-1.5 text-white">
                        Premium
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-[11px] text-gray-300 line-clamp-1">
                    {group.description || "Grupo exclusivo para usuários verificados"}
                  </p>

                  <div className="flex items-center space-x-1 text-gray-300">
                    <Users className="w-3 h-3" />
                    <span className="text-[11px]">{group.members} online</span>
                  </div>
                </div>

                {group.isHot && (
                  <span className="text-[10px] text-gray-300 whitespace-nowrap">
                    R$ {group.name.includes('HOT') ? '49,90' : '29,90'}/mês
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}