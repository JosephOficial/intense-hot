import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { EventsSection } from "@/components/swing/EventsSection";
import { HousesSection } from "@/components/swing/HousesSection";
import { SWING_HOUSES } from "@/data/swingHouses";
import { useSwingFavorites } from "@/hooks/useSwingFavorites";

export default function SwingHouses() {
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useSwingFavorites();
  // Favoritas primeiro, sem mudar a ordem das demais.
  const houses = [...SWING_HOUSES].sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)));

  return (
    <div className="min-h-screen bg-dark pb-28 pt-20">
      <Header title="Casas de Swing" />
      <main className="mx-auto w-full max-w-3xl space-y-8 px-4">
        <p className="text-sm text-gray-300">Descubra os melhores locais e eventos para casais.</p>
        <HousesSection
          swingHouses={houses}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onViewAllClick={(houseId) => navigate(`/swing-houses/${houseId}`)}
        />
        <EventsSection houses={SWING_HOUSES} />
      </main>
      <BottomNav />
    </div>
  );
}
