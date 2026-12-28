import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { splitEvents, type HouseEvent } from "@/data/swingHouses";
import type { SwingHouse, SwingHouseEvent } from "@/types/swing";
import { EventCard } from "./EventCard";
import { EventDetailsDialog } from "./EventDetailsDialog";

interface EventsSectionProps {
  houses: SwingHouse[];
  /** Esconde o botão "Ver a casa" quando já estamos na página dela. */
  insideHouse?: boolean;
  /** Só para o ADM. */
  onEditEvent?: (event: SwingHouseEvent) => void;
}

export function EventsSection({ houses, insideHouse, onEditEvent }: EventsSectionProps) {
  const [selected, setSelected] = useState<HouseEvent | null>(null);
  const { upcoming, past } = splitEvents(houses);

  return (
    <>
      <section>
        <h2 className="mb-3 text-xl font-semibold text-white">Próximos eventos</h2>
        {upcoming.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {upcoming.map((item) => <EventCard key={item.event.id} item={item} onClick={() => setSelected(item)} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-700 p-6 text-center">
            <CalendarDays className="h-8 w-8 text-primary" />
            <p className="text-sm text-gray-300">Nenhum evento marcado por enquanto.</p>
            <Button asChild variant="outline" size="sm"><Link to="/salas">Ver festas da comunidade</Link></Button>
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold text-white">Eventos anteriores</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {past.map((item) => <EventCard key={item.event.id} item={item} past onClick={() => setSelected(item)} />)}
          </div>
        </section>
      )}

      <EventDetailsDialog
        item={selected}
        insideHouse={insideHouse}
        onClose={() => setSelected(null)}
        onEdit={onEditEvent && selected ? () => { onEditEvent(selected.event); setSelected(null); } : undefined}
      />
    </>
  );
}
