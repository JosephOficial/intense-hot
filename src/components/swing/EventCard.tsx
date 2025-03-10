
import { Button } from "@/components/ui/button";

interface SwingHouseEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  price?: string;
  location?: string;
  highlight?: string;
}

interface EventCardProps {
  event: SwingHouseEvent;
  houseId: string;
  houseName: string;
  imageUrl: string;
  onEventClick: (houseId: string, eventId: string) => void;
}

export function EventCard({ 
  event, 
  houseId, 
  houseName, 
  imageUrl, 
  onEventClick 
}: EventCardProps) {
  return (
    <div 
      className="relative flex-shrink-0 overflow-hidden shadow-lg cursor-pointer transition-all neon-border"
      onClick={() => onEventClick(houseId, event.id)}
    >
      <img 
        src={imageUrl} 
        alt={houseName}
        className="w-full h-48 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent"></div>
      <div className="absolute bottom-0 p-4 w-full">
        <div className="flex flex-col">
          {event.highlight && (
            <span className="text-primary text-sm font-bold mb-1">{event.highlight}</span>
          )}
          <h3 className="text-white font-bold text-xl mb-1">{event.title}</h3>
          <p className="text-gray-300 text-sm mb-3">{event.description}</p>
          
          <div className="flex flex-col space-y-1">
            {event.location && (
              <span className="text-xs text-gray-300">LOCAL: {event.location}</span>
            )}
            <span className="text-xs text-gray-300">DATA: {event.date} | {event.time}</span>
            {event.price && (
              <span className="text-xs text-gray-300">INGRESSO: {event.price}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
