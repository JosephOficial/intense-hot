import { Heart, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { splitEvents } from "@/data/swingHouses";
import { SwingHouse } from "@/types/swing";

interface HouseCardCompactProps {
  house: SwingHouse;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onViewAllClick: (houseId: string) => void;
}

export function HouseCardCompact({
  house,
  isFavorite,
  onToggleFavorite,
  onViewAllClick
}: HouseCardCompactProps) {
  const upcoming = splitEvents([house]).upcoming.length;
  return (
    <Card 
      className="bg-dark-lighter border-gray-800 overflow-hidden neon-border cursor-pointer hover:scale-[1.02] transition-transform"
      onClick={() => onViewAllClick(house.id)}
    >
      <div className="relative aspect-[4/5]">
        <img 
          src={house.imageUrl} 
          alt={house.name}
          className="w-full h-full object-cover"
        />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        {house.isPublished === false && (
          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">Oculta</span>
        )}

        {/* Favorite button */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(house.id);
          }}
          aria-label={isFavorite ? `Remover ${house.name} dos favoritos` : `Favoritar ${house.name}`}
          className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full backdrop-blur-sm"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'text-red-500 fill-red-500' : 'text-white'}`} />
        </button>
        
        {/* House info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-white font-bold text-sm mb-1 leading-tight">{house.name}</h3>
          
          <div className="flex items-center justify-between">
            <p className="text-gray-300 text-xs truncate">{house.location}</p>
            {house.rating !== undefined && (
              <div className="flex items-center ml-2">
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                <span className="text-white text-xs ml-1">{house.rating.toLocaleString("pt-BR")}</span>
              </div>
            )}
          </div>
          
          {/* Events indicator */}
          {upcoming > 0 && (
            <div className="mt-2">
              <div className="inline-block bg-primary/90 text-black text-xs px-2 py-1 rounded-full font-medium">
                {upcoming} evento{upcoming > 1 ? 's' : ''}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}