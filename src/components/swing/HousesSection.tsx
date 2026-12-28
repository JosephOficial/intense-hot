
import { SwingHouse } from "@/types/swing";
import { HouseCardCompact } from "./HouseCardCompact";

interface HousesSectionProps {
  swingHouses: SwingHouse[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onViewAllClick: (houseId: string) => void;
}

export function HousesSection({
  swingHouses,
  favorites,
  onToggleFavorite,
  onViewAllClick
}: HousesSectionProps) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-white mb-4">Todos os Locais</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {swingHouses.map(house => (
          <HouseCardCompact
            key={house.id}
            house={house}
            isFavorite={favorites.includes(house.id)}
            onToggleFavorite={onToggleFavorite}
            onViewAllClick={onViewAllClick}
          />
        ))}
      </div>
    </section>
  );
}
