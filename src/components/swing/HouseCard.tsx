
import { Heart, Share2, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SwingHouse } from "@/types/swing";
import { EventListItem } from "@/components/swing/EventListItem";

interface HouseCardProps {
  house: SwingHouse;
  onToggleFavorite: (id: string) => void;
  onShare: (house: SwingHouse) => void;
  onEventClick: (houseId: string, eventId: string) => void;
  onViewAllClick: (houseId: string) => void;
}

export function HouseCard({
  house,
  onToggleFavorite,
  onShare,
  onEventClick,
  onViewAllClick
}: HouseCardProps) {
  return (
    <Card className="bg-dark-lighter border-gray-800 overflow-hidden neon-border">
      <div className="relative">
        <img 
          src={house.imageUrl} 
          alt={house.name}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-2 right-2 flex space-x-2">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(house.id);
            }}
            className="p-2 bg-black/60 rounded-full backdrop-blur-sm"
          >
            <Heart className={`h-5 w-5 ${house.isFavorite ? 'text-red-500 fill-red-500' : 'text-white'}`} />
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onShare(house);
            }}
            className="p-2 bg-black/60 rounded-full backdrop-blur-sm"
          >
            <Share2 className="h-5 w-5 text-white" />
          </button>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xl font-bold text-white">{house.name}</h3>
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-white ml-1">{house.rating}</span>
          </div>
        </div>
        
        <p className="text-gray-400 text-sm mb-3">{house.location}</p>
        
        <h4 className="text-white font-semibold mb-2">Próximos Eventos:</h4>
        <div className="space-y-3 mb-4">
          {house.featuredEvents.map(event => (
            <EventListItem 
              key={event.id}
              event={event}
              onClick={() => onEventClick(house.id, event.id)}
            />
          ))}
        </div>
        
        <Button 
          className="w-full bg-primary hover:bg-primary-hover text-black"
          onClick={() => onViewAllClick(house.id)}
        >
          Ver Todos os Eventos <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
