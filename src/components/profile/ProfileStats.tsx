import { Star } from "lucide-react";

export function ProfileStats() {
  return (
    <div className="grid grid-cols-3 gap-4 mt-6 mb-8">
      <div className="text-center">
        <div className="text-2xl font-bold text-white">128</div>
        <div className="text-sm text-gray-400">Seguidores</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-white">45</div>
        <div className="text-sm text-gray-400">Seguindo</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-white">4.8</div>
        <div className="flex justify-center">
          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
        </div>
      </div>
    </div>
  );
}