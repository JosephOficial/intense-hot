import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PartyEventMedia } from "@/types/parties";

interface EventMediaCarouselProps {
  media: PartyEventMedia[];
  title: string;
}

export function EventMediaCarousel({ media, title }: EventMediaCarouselProps) {
  const [active, setActive] = useState(0);
  const next = useCallback(() => setActive((current) => media.length ? (current + 1) % media.length : 0), [media.length]);
  const previous = () => setActive((current) => media.length ? (current - 1 + media.length) % media.length : 0);

  useEffect(() => {
    setActive(0);
  }, [media.length]);

  useEffect(() => {
    if (media.length < 2 || media[active]?.media_type === "video") return;
    const timer = window.setTimeout(next, 5000);
    return () => window.clearTimeout(timer);
  }, [active, media, next]);

  const item = media[active];
  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
      {!item ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
          <ImageIcon className="h-10 w-10" />
          <span className="text-sm">Mídia do evento</span>
        </div>
      ) : item.media_type === "video" ? (
        <video
          key={item.id}
          src={item.media_url}
          className="h-full w-full object-cover"
          autoPlay
          muted
          playsInline
          controls
          onEnded={next}
        />
      ) : (
        <img src={item.media_url} alt={`${title} — foto ${active + 1}`} className="h-full w-full object-cover" />
      )}

      {media.length > 1 && (
        <>
          <Button variant="secondary" size="icon" onClick={previous} className="absolute left-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-background/70" aria-label="Mídia anterior">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={next} className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-background/70" aria-label="Próxima mídia">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5" aria-label={`${active + 1} de ${media.length}`}>
            {media.map((mediaItem, index) => (
              <span key={mediaItem.id} className={`h-1.5 rounded-full transition-all ${index === active ? "w-5 bg-primary" : "w-1.5 bg-foreground/60"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
