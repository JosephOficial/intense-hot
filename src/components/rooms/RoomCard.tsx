import { Badge } from "@/components/ui/badge";

interface RoomCardProps {
  name: string;
  description: string;
  image: string;
  activeUsers: number;
  isPremium?: boolean;
}

export function RoomCard({ name, description, image, activeUsers, isPremium }: RoomCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl p-4">
      <div className="absolute inset-0 z-0">
        <img src={image} alt={name} className="h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/30" />
      </div>
      
      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">{name}</h3>
            <p className="text-sm text-gray-300">{activeUsers} perfis online</p>
          </div>
          {isPremium && (
            <Badge variant="secondary" className="bg-primary text-white">
              Premium
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}