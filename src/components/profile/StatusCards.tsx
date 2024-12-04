import { Crown, Heart } from "lucide-react";

interface StatusCardsProps {
  profile: {
    is_couple: boolean;
    is_premium?: boolean;
  };
}

export function StatusCards({ profile }: StatusCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-dark-lighter rounded-xl p-6 shadow-lg backdrop-blur-sm bg-opacity-90">
        <div className="flex items-center space-x-3">
          <Heart className="h-6 w-6 text-red-500" />
          <span className="text-sm font-medium text-gray-300">Status</span>
        </div>
        <p className="mt-2 text-xl text-white font-semibold">
          {profile.is_couple ? "Casal" : "Single"}
        </p>
      </div>
      
      <div className="bg-dark-lighter rounded-xl p-6 shadow-lg backdrop-blur-sm bg-opacity-90">
        <div className="flex items-center space-x-3">
          <Crown className="h-6 w-6 text-yellow-500" />
          <span className="text-sm font-medium text-gray-300">Membro</span>
        </div>
        <p className="mt-2 text-xl text-white font-semibold">
          {profile.is_premium ? "Premium" : "Free"}
        </p>
      </div>
    </div>
  );
}