import { memo } from "react";
import { CalendarDays, ImageOff } from "lucide-react";
import type { PartyEvent } from "@/types/parties";

interface Props {
  event: PartyEvent;
  onClick: () => void;
}

function coverFor(event: PartyEvent) {
  return (
    event.media.find((item) => item.media_type === "image") ??
    event.media[0] ??
    null
  );
}

export const PartyEventCompactCard = memo(function PartyEventCompactCard({ event, onClick }: Props) {
  const cover = coverFor(event);
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-xl border border-white/10 bg-card-soft text-left transition-all hover:border-primary/60 hover:shadow-[0_8px_24px_hsl(var(--primary)/0.18)]"
    >
      <div className="aspect-square w-full overflow-hidden bg-black/40">
        {cover ? (
          cover.media_type === "video" ? (
            <video
              src={cover.media_url}
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <img
              src={cover.media_url}
              alt={event.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-9 w-9" />
          </div>
        )}
      </div>
      <div className="space-y-1 p-2">
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-card-foreground">{event.title}</h3>
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <CalendarDays className="h-3 w-3 shrink-0" />
          <span>{new Intl.DateTimeFormat("pt-BR").format(new Date(`${event.event_date}T12:00:00`))}</span>
        </div>
      </div>
    </button>
  );
});
