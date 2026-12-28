import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Loader2, Plus } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { EventsSection } from "@/components/swing/EventsSection";
import { HouseFormDialog } from "@/components/swing/HouseFormDialog";
import { HousesSection } from "@/components/swing/HousesSection";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useSwingFavorites } from "@/hooks/useSwingFavorites";
import { useSwingHouses } from "@/hooks/useSwingHouses";

export default function SwingHouses() {
  const navigate = useNavigate();
  const user = useUser();
  const { data: admin } = useAdminCheck(user?.id);
  const { data, isLoading, refetch } = useSwingHouses();
  const { favorites, toggleFavorite } = useSwingFavorites();
  const [creating, setCreating] = useState(false);
  const canManage = Boolean(admin?.isAdmin && data?.editable);
  // Favoritas primeiro, sem mudar a ordem das demais.
  const houses = [...(data?.houses ?? [])].sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)));

  return (
    <div className="min-h-screen bg-dark pb-28 pt-20">
      <Header title="Casas de Swing" />
      <main className="mx-auto w-full max-w-3xl space-y-8 px-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-gray-300">Descubra os melhores locais e eventos para casais.</p>
          {canManage && <Button size="sm" className="shrink-0 gap-1.5" onClick={() => setCreating(true)}><Plus className="h-4 w-4" />Nova casa</Button>}
        </div>
        {isLoading ? (
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" aria-label="Carregando" />
        ) : !data ? (
          <div className="space-y-3 text-center text-sm text-gray-300">
            <p>Não foi possível carregar as casas.</p>
            <Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>
          </div>
        ) : houses.length ? (
          <>
            <HousesSection
              swingHouses={houses}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onViewAllClick={(houseId) => navigate(`/swing-houses/${houseId}`)}
            />
            <EventsSection houses={data.houses} />
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-700 p-6 text-center text-sm text-gray-300">Nenhuma casa cadastrada por enquanto.</p>
        )}
      </main>
      {creating && <HouseFormDialog onClose={() => setCreating(false)} />}
      <BottomNav />
    </div>
  );
}
