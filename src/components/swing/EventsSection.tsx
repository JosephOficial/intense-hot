import { SwingHouse } from "@/types/swing";
import { EventCard } from "./EventCard";

interface EventsSectionProps {
  swingHouses: SwingHouse[];
  onEventClick: (houseId: string, eventId: string) => void;
}

export function EventsSection({ swingHouses, onEventClick }: EventsSectionProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Próximos Eventos</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {swingHouses.flatMap(house =>
          house.featuredEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              houseId={house.id}
              houseName={house.name}
              imageUrl={house.imageUrl}
              onEventClick={onEventClick}
            />
          ))
        )}
      </div>
    </div>
  );
}