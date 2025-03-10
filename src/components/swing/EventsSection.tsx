
import { SwingHouse } from "@/types/swing";
import { EventCard } from "./EventCard";

interface EventsSectionProps {
  swingHouses: SwingHouse[];
  onEventClick: (houseId: string, eventId: string) => void;
}

export function EventsSection({ swingHouses, onEventClick }: EventsSectionProps) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-white mb-4">Eventos em Destaque</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {swingHouses.flatMap(house => 
          house.featuredEvents.slice(0, 1).map(event => (
            <EventCard 
              key={event.id}
              event={event}
              houseId={house.id}
              houseName={house.name}
              imageUrl={house.imageUrl}
              rating={house.rating}
              onEventClick={onEventClick}
            />
          ))
        )}
      </div>
    </section>
  );
}
