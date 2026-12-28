import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { CalendarPlus, Heart, Loader2, MapPin, Navigation, Pencil, Share2, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { EventFormDialog } from "@/components/swing/EventFormDialog";
import { EventsSection } from "@/components/swing/EventsSection";
import { HouseFormDialog } from "@/components/swing/HouseFormDialog";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useSwingFavorites } from "@/hooks/useSwingFavorites";
import { useSwingHouses } from "@/hooks/useSwingHouses";
import type { SwingHouseEvent } from "@/types/swing";
import { shareLink } from "@/utils/shareLink";

export default function SwingHouse() {
  const { houseId } = useParams();
  const navigate = useNavigate();
  const user = useUser();
  const { data: admin } = useAdminCheck(user?.id);
  const { data, isLoading, isError } = useSwingHouses();
  const [editingHouse, setEditingHouse] = useState(false);
  const [eventForm, setEventForm] = useState<{ event?: SwingHouseEvent } | null>(null);
  const { favorites, toggleFavorite } = useSwingFavorites();
  const house = data?.houses.find((item) => item.id === houseId);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Carregando" />
      </div>
    );
  }

  if (!house) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-dark px-4 text-center">
        <Header title="Casas de Swing" />
        <p className="text-gray-300">{isError ? "Não foi possível carregar a casa." : "Não encontramos esta casa."}</p>
        <Button asChild><Link to="/casas-de-swing">Ver todas as casas</Link></Button>
        <BottomNav />
      </div>
    );
  }

  const canManage = Boolean(admin?.isAdmin && data?.editable);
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
              {house.rating !== undefined && <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />{house.rating.toLocaleString("pt-BR")}</span>}
              {house.isPublished === false && <span className="rounded-full bg-black/70 px-2 py-0.5 text-xs">Oculta</span>}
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
          {canManage && (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" className="gap-2" onClick={() => setEditingHouse(true)}><Pencil className="h-4 w-4" />Editar casa</Button>
              <Button className="gap-2" onClick={() => setEventForm({})}><CalendarPlus className="h-4 w-4" />Novo evento</Button>
            </div>
          )}
          {house.description && <p className="whitespace-pre-line text-sm text-gray-300">{house.description}</p>}
          <EventsSection houses={[house]} insideHouse onEditEvent={canManage ? (event) => setEventForm({ event }) : undefined} />
        </div>
      </main>
      {editingHouse && <HouseFormDialog house={house} onClose={() => setEditingHouse(false)} onDeleted={() => navigate("/casas-de-swing", { replace: true })} />}
      {eventForm && <EventFormDialog house={house} event={eventForm.event} onClose={() => setEventForm(null)} />}
      <BottomNav />
    </div>
  );
}
