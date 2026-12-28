import { CalendarDays, MapPin } from "lucide-react";
import type { HouseEvent } from "@/data/swingHouses";

interface EventCardProps {
  item: HouseEvent;
  past?: boolean;
  onClick: () => void;
}

export function EventCard({ item: { house, event }, past, onClick }: EventCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full overflow-hidden rounded-lg border border-gray-800 bg-dark-lighter/60 text-left transition-colors hover:border-primary"
    >
      <img src={house.imageUrl} alt="" className={`w-28 shrink-0 object-cover sm:w-36 ${past ? "grayscale" : ""}`} />
      <div className="min-w-0 flex-1 space-y-1 p-3">
        <h3 className="font-semibold leading-tight text-white">{event.title}</h3>
        <p className="flex items-center gap-1.5 text-xs text-gray-400"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{house.name}, {house.location}</span></p>
        <p className="flex items-center gap-1.5 text-xs text-gray-300"><CalendarDays className="h-3.5 w-3.5 shrink-0" />{event.date} às {event.time}</p>
        {past
          ? <p className="text-xs font-medium text-gray-400">Já aconteceu</p>
          : event.price && <p className="text-sm font-semibold text-primary">{event.price}</p>}
      </div>
    </button>
  );
}
