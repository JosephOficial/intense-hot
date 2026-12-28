import { Crown } from "lucide-react";

interface StatusCardsProps {
  profile: {
    is_couple: boolean;
    is_premium?: boolean;
  };
}

export function StatusCards({ profile }: StatusCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-6 px-6 mt-4">
      <div className="bg-dark-lighter rounded-xl p-6 shadow-lg">
        <div className="flex items-center space-x-2">
          <span className="text-red-500">❤️</span>
          <span className="text-sm font-medium text-gray-300">Status</span>
        </div>
        <p className="mt-1 text-white font-semibold">
          {profile.is_couple ? "Casal" : "Solteiro(a)"}
        </p>
      </div>
      
      <div className="bg-dark-lighter rounded-xl p-6 shadow-lg">
        <div className="flex items-center space-x-2">
          <Crown className="h-4 w-4 text-yellow-500" />
          <span className="text-sm font-medium text-gray-300">Membro</span>
        </div>
        <p className="mt-1 text-white font-semibold">
          {profile.is_premium ? "Premium" : "Grátis"}
        </p>
      </div>
    </div>
  );
}