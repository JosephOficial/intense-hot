import { SwingHouse } from "@/types/swing";
import { EventCard } from "./EventCard";
interface EventsSectionProps {
  swingHouses: SwingHouse[];
  onEventClick: (houseId: string, eventId: string) => void;
}
export function EventsSection({
  swingHouses,
  onEventClick
}: EventsSectionProps) {
  return;
}