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
  const getGroupImage = (groupName: string) => {
    const name = groupName.toLowerCase();
    if (name.includes('hot') || name.includes('intense')) {
      return "https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&q=80";
    }
    if (name.includes('zone')) {
      return "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80";
    }
    if (name.includes('party') || name.includes('festa')) {
      return "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80";
    }
    if (name.includes('after')) {
      return "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80";
    }
    if (name.includes('vip')) {
      return "https://images.unsplash.com/photo-1517263904808-5dc91e3e7044?auto=format&fit=crop&q=80";
    }
    if (name.includes('encontro')) {
      return "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&q=80";
    }
    if (name.includes('amizade')) {
      return "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80";
    }
    if (name.includes('lgbt')) {
      return "https://images.unsplash.com/photo-1561612217-e5147162fd31?auto=format&fit=crop&q=80";
    }
    if (name.includes('bate-papo') || name.includes('chat')) {
      return "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&q=80";
    }
    // Default image for other groups
    return "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80";
  };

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
                src={getGroupImage(group.name)}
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