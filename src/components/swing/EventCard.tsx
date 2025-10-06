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
    <div className="relative overflow-hidden rounded-lg border border-gray-800 bg-gray-900/50 transition-all hover:border-primary">
      <div className="aspect-video">
        <img src={imageUrl} alt={houseName} className="h-full w-full object-cover" />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white">{event.title}</h3>
        <p className="text-sm text-gray-400">{houseName}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm text-gray-300">{event.date} - {event.time}</span>
          {event.price && <span className="text-sm font-medium text-primary">{event.price}</span>}
        </div>
        <Button 
          onClick={() => onEventClick(houseId, event.id)}
          className="mt-3 w-full"
          variant="outline"
        >
          Ver Detalhes
        </Button>
      </div>
    </div>
  );
}