
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SwingHouseEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
}

interface EventCardProps {
  event: SwingHouseEvent;
  houseId: string;
  houseName: string;
  imageUrl: string;
  rating: number;
  onEventClick: (houseId: string, eventId: string) => void;
}

export function EventCard({ 
  event, 
  houseId, 
  houseName, 
  imageUrl, 
  rating, 
  onEventClick 
}: EventCardProps) {
  return (
    <div 
      className="relative flex-shrink-0 rounded-xl overflow-hidden shadow-lg cursor-pointer neon-border transition-all"
      onClick={() => onEventClick(houseId, event.id)}
    >
      <img 
        src={imageUrl} 
        alt={houseName}
        className="w-full h-48 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
      <div className="absolute bottom-0 p-4 w-full">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-primary">{event.date} • {event.time}</span>
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-white ml-1">{rating}</span>
          </div>
        </div>
        <h3 className="text-white font-bold text-lg">{event.title}</h3>
        <p className="text-gray-300 text-sm mb-2">{houseName}</p>
        <Button 
          variant="default" 
          size="sm" 
          className="w-full mt-2 bg-primary hover:bg-primary-hover text-black"
        >
          Ver Detalhes <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
