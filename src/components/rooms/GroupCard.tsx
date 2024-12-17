import { Badge } from "@/components/ui/badge";
import { Crown, Users2, MessageSquare } from "lucide-react";
import { GroupStats } from "./GroupStats";

interface GroupCardProps {
  name: string;
  onlineUsers: number;
  messageCount: number;
  imageUrl: string;
}

export function GroupCard({ name, onlineUsers, messageCount, imageUrl }: GroupCardProps) {
  return (
    <div className="relative h-[120px] w-full">
      <div className="absolute inset-0">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/80" />
      </div>
      
      <div className="relative z-10 h-full p-4 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold text-white">
                {name}
              </h3>
              <Users2 className="h-4 w-4 text-gray-300" />
            </div>
            {!name.includes("TODAS AS REGIÕES") && (
              <Badge 
                variant="secondary" 
                className="bg-yellow-500 text-dark font-semibold flex items-center gap-1 px-2"
              >
                <Crown className="h-3 w-3" />
                PREMIUM
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-gray-300">
              <MessageSquare className="h-4 w-4" />
              <span className="text-sm">{messageCount}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-300">
              <Users2 className="h-4 w-4" />
              <span className="text-sm">{onlineUsers} online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}