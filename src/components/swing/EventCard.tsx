import { Button } from "@/components/ui/button";
interface SwingHouseEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  price?: string;
  location?: string;
  highlight?: string;
}
interface EventCardProps {
  event: SwingHouseEvent;
  houseId: string;
  houseName: string;
  imageUrl: string;
  onEventClick: (houseId: string, eventId: string) => void;
}
export function EventCard({
  event,
  houseId,
  houseName,
  imageUrl,
  onEventClick
}: EventCardProps) {
  return;
}