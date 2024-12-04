import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
    if (name.includes('anime') || name.includes('k-drama') || name.includes('dorama')) {
      return "https://images.unsplash.com/photo-1612531822963-2f5cc87295c1?auto=format&fit=crop&q=80";
    }
    if (name.includes('cabaré')) {
      return "https://images.unsplash.com/photo-1517263904808-5dc91e3e7044?auto=format&fit=crop&q=80";
    }
    if (name.includes('meditar')) {
      return "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80";
    }
    if (name.includes('amizade') || name.includes('são paulo')) {
      return "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80";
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
          className="relative overflow-hidden rounded-xl bg-gray-900/50 cursor-pointer transition-all hover:bg-gray-800/50"
        >
          {/* Background Image */}
          <div className="relative h-[120px] w-full">
            <div className="absolute inset-0">
              <img
                src={getGroupImage(group.name)}
                alt={group.name}
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/80" />
            </div>
            
            {/* Content */}
            <div className="relative z-10 h-full p-4 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    {group.name}
                  </h3>
                  {group.isHot && (
                    <Badge variant="secondary" className="bg-primary text-white">
                      HOT
                    </Badge>
                  )}
                </div>
                
                <p className="text-sm text-gray-300">
                  {group.members.toLocaleString()} participantes
                </p>
              </div>

              {/* Avatar Stack */}
              <div className="flex items-center -space-x-2">
                {Array(6).fill(0).map((_, index) => (
                  <Avatar key={index} className="border-2 border-gray-900 h-8 w-8">
                    <AvatarImage src={`https://i.pravatar.cc/150?img=${index + 10}`} />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                ))}
                <div className="ml-2 flex items-center justify-center rounded-full border-2 border-gray-900 bg-gray-800 h-8 w-8">
                  <span className="text-xs text-white">+{group.members > 6 ? group.members - 6 : 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages Badge - Only show if there are new messages */}
          {group.name.toLowerCase().includes('cabaré') && (
            <div className="absolute top-4 right-4 px-2 py-1 rounded-full bg-primary/90 text-white text-xs">
              99+ novas mensagens
            </div>
          )}
        </div>
      ))}
    </div>
  );
}