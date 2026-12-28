import { useNavigate } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, Share2, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { splitEvents, type HouseEvent } from "@/data/swingHouses";
import { shareLink } from "@/utils/shareLink";

interface EventDetailsDialogProps {
  item: HouseEvent | null;
  insideHouse?: boolean;
  onClose: () => void;
  onEdit?: () => void;
}

export function EventDetailsDialog({ item, insideHouse, onClose, onEdit }: EventDetailsDialogProps) {
  const navigate = useNavigate();
  if (!item) return null;
  const { house, event } = item;
  const past = splitEvents([house]).past.some((other) => other.event.id === event.id);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-md overflow-y-auto rounded-lg border-gray-800 bg-dark p-0">
        <div className="relative aspect-video">
          <img src={house.imageUrl} alt="" className={`h-full w-full object-cover ${past ? "grayscale" : ""}`} />
          {(past || event.highlight) && (
            <span className="absolute bottom-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              {past ? "Já aconteceu" : event.highlight}
            </span>
          )}
        </div>
        <div className="space-y-4 p-5 pt-1">
          <DialogTitle className="text-xl text-white">{event.title}</DialogTitle>
          <DialogDescription className="text-sm text-gray-300">{event.description}</DialogDescription>
          <div className="space-y-2 text-sm text-gray-300">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-primary" />{house.name}, {house.location}</p>
            <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0 text-primary" />{event.date}</p>
            <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 shrink-0 text-primary" />{event.time}</p>
            {event.price && <p className="flex items-center gap-2"><Ticket className="h-4 w-4 shrink-0 text-primary" />{event.price}</p>}
          </div>
          <div className="flex gap-2">
            {onEdit && <Button className="flex-1" onClick={onEdit}>Editar</Button>}
            {!insideHouse && <Button className="flex-1" onClick={() => navigate(`/swing-houses/${house.id}`)}>Ver a casa</Button>}
            <Button variant="outline" className="flex-1 gap-2" onClick={() => shareLink(`${event.title} - ${house.name}`, `/swing-houses/${house.id}`)}>
              <Share2 className="h-4 w-4" />Compartilhar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
