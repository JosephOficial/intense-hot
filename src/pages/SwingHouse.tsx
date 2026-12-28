import { Link, useParams } from "react-router-dom";
import { Heart, MapPin, Navigation, Share2, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { EventsSection } from "@/components/swing/EventsSection";
import { SWING_HOUSES } from "@/data/swingHouses";
import { useSwingFavorites } from "@/hooks/useSwingFavorites";
import { shareLink } from "@/utils/shareLink";

export default function SwingHouse() {
  const { houseId } = useParams();
  const { favorites, toggleFavorite } = useSwingFavorites();
  const house = SWING_HOUSES.find((item) => item.id === houseId);

  if (!house) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-dark px-4 text-center">
        <Header title="Casas de Swing" />
        <p className="text-gray-300">Não encontramos esta casa.</p>
        <Button asChild><Link to="/casas-de-swing">Ver todas as casas</Link></Button>
        <BottomNav />
      </div>
    );
  }

  const isFavorite = favorites.includes(house.id);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${house.name} ${house.location}`)}`;

  return (
    <div className="min-h-screen bg-dark pb-28 pt-16">
      <Header title={house.name} />
      <main className="mx-auto w-full max-w-3xl">
        <div className="relative aspect-[4/3] sm:aspect-[21/9]">
          <img src={house.imageUrl} alt={house.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 space-y-1 p-4">
            <h1 className="text-3xl font-bold text-white">{house.name}</h1>
            <p className="flex items-center gap-4 text-sm text-gray-200">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{house.location}</span>
              <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />{house.rating.toLocaleString("pt-BR")}</span>
            </p>
          </div>
        </div>

        <div className="space-y-8 px-4 pt-4">
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" className="gap-2 px-2" onClick={() => toggleFavorite(house.id)} aria-pressed={isFavorite}>
              <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />{isFavorite ? "Favorita" : "Favoritar"}
            </Button>
            <Button asChild variant="outline" className="gap-2 px-2">
              <a href={mapUrl} target="_blank" rel="noopener noreferrer"><Navigation className="h-4 w-4" />Mapa</a>
            </Button>
            <Button variant="outline" className="gap-2 px-2" onClick={() => shareLink(house.name, `/swing-houses/${house.id}`)}>
              <Share2 className="h-4 w-4" />Enviar
            </Button>
          </div>
          <EventsSection houses={[house]} insideHouse />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
