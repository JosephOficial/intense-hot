
import { SwingHouseEvent } from "@/types/swing";

interface EventListItemProps {
  event: SwingHouseEvent;
  onClick: () => void;
}

export function EventListItem({ event, onClick }: EventListItemProps) {
  return (
    <div 
      className="p-3 rounded-lg bg-dark border border-gray-800 cursor-pointer hover:border-primary/50 transition-all"
      onClick={onClick}
    >
      <div className="flex justify-between items-center mb-1">
        <span className="text-primary text-sm font-medium">{event.date} • {event.time}</span>
      </div>
      <h5 className="text-white font-medium">{event.title}</h5>
      <p className="text-gray-400 text-sm">{event.description}</p>
      {event.price && (
        <p className="text-gray-400 text-xs mt-1">Ingresso: {event.price}</p>
      )}
    </div>
  );
}
