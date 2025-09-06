
import { SwingHouse } from "@/types/swing";
import { HouseCard } from "./HouseCard";

interface HousesSectionProps {
  swingHouses: SwingHouse[];
  onToggleFavorite: (id: string) => void;
  onShare: (house: SwingHouse) => void;
  onEventClick: (houseId: string, eventId: string) => void;
  onViewAllClick: (houseId: string) => void;
}

export function HousesSection({
  swingHouses,
  onToggleFavorite,
  onShare,
  onEventClick,
  onViewAllClick
}: HousesSectionProps) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-white mb-4">Todos os Locais</h2>
      <div className="grid grid-cols-1 gap-6">
        {swingHouses.map(house => (
          <HouseCard
            key={house.id}
            house={house}
            onToggleFavorite={onToggleFavorite}
            onShare={onShare}
            onEventClick={onEventClick}
            onViewAllClick={onViewAllClick}
          />
        ))}
      </div>
    </section>
  );
}
