import { memo } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Eye, Play } from "lucide-react";

export const LIVE_MARKER = "##LIVE##";

export interface LiveShareData {
  userId: string;
  name: string;
  avatar?: string | null;
  location?: string | null;
  url?: string;
}

export function buildLiveShareContent(data: LiveShareData) {
  return `${LIVE_MARKER}${JSON.stringify(data)}`;
}

export function parseLiveShare(content?: string | null): LiveShareData | null {
  if (!content || !content.startsWith(LIVE_MARKER)) return null;
  try {
    const parsed = JSON.parse(content.slice(LIVE_MARKER.length));
    if (!parsed?.userId) return null;
    return parsed as LiveShareData;
  } catch {
    return null;
  }
}

export const LiveSharePreview = memo(function LiveSharePreview({ data }: { data: LiveShareData }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(`/live/${data.userId}`)}
      className="group relative w-[260px] overflow-hidden rounded-2xl border border-primary/40 bg-black/60 text-left shadow-lg transition-transform active:scale-[0.98]"
      aria-label={`Assistir a live de ${data.name}`}
    >
      <div className="relative h-[150px] w-full overflow-hidden">
        <img
          src={data.avatar || "/placeholder.svg"}
          alt={`Live de ${data.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />

        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> ao vivo
        </span>
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
          <Eye className="h-3 w-3" /> agora
        </span>

        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-md ring-2 ring-white/40">
            <Play className="h-5 w-5 translate-x-[1px] fill-white text-white" />
          </span>
        </span>

        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-2.5">
          <Avatar className="h-8 w-8 ring-2 ring-primary">
            <AvatarImage src={data.avatar || ""} alt={data.name} />
            <AvatarFallback>{data.name?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">{data.name}</p>
            <p className="truncate text-[10px] text-white/70">
              {data.location || "Transmitindo agora"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-2">
        <p className="text-[11px] text-white/70">Toque para assistir</p>
        <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase text-primary-foreground">
          Assistir
        </span>
      </div>
    </button>
  );
});
