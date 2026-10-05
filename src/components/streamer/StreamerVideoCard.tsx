import { memo } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Crown, Play } from "lucide-react";
import { formatDuration, formatPrice, type StreamerVideo } from "@/hooks/useStreamer";

export function AccessBadge({ video }: { video: StreamerVideo }) {
  if (video.access_type === "free") return <span className="rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-white">GRÁTIS</span>;
  if (video.access_type === "subscription")
    return <span className="flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-black"><Crown className="h-3 w-3" />VIP</span>;
  return <span className="flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground"><Lock className="h-3 w-3" />{formatPrice(video.price_cents)}</span>;
}

export const StreamerVideoCard = memo(function StreamerVideoCard({ video, progress, wide }: { video: StreamerVideo; progress?: number; wide?: boolean }) {
  const navigate = useNavigate();
  const pct = progress && video.duration_seconds ? Math.min(100, (progress / video.duration_seconds) * 100) : 0;
  return (
    <button
      type="button"
      onClick={() => navigate(`/streamer/video/${video.id}`)}
      className={`group shrink-0 snap-start text-left ${wide ? "w-full" : "w-[44vw] max-w-[220px] sm:w-[200px]"}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 bg-card-soft transition-all group-hover:border-primary/60 group-hover:shadow-[0_8px_30px_-8px_hsl(346_84%_56%/0.5)]">
        {video.thumbnail_url ? (
          <img src={video.thumbnail_url} alt={video.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center"><Play className="h-10 w-10 text-primary/60" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/50" />
        <div className="absolute left-2 top-2 flex items-center gap-1.5 max-w-[85%]">
          <img src={video.creator?.avatar_url || "/placeholder.svg"} alt="" className="h-7 w-7 shrink-0 rounded-full border-2 border-primary object-cover" />
          <span className="truncate text-[11px] font-semibold text-white drop-shadow">{video.creator?.full_name || "Criador"}</span>
        </div>
        <div className="absolute right-2 bottom-12"><AccessBadge video={video} /></div>
        <div className="absolute inset-x-0 bottom-0 p-2">
          <p className="line-clamp-2 text-sm font-extrabold uppercase leading-tight tracking-tight text-white">{video.title}</p>
          {video.duration_seconds > 0 && <p className="mt-0.5 text-[10px] text-white/60">{formatDuration(video.duration_seconds)}</p>}
        </div>
        {pct > 0 && <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20"><div className="h-full bg-primary" style={{ width: `${pct}%` }} /></div>}
      </div>
    </button>
  );
});

export function StreamerRow({ title, videos, progressMap }: { title: string; videos: StreamerVideo[]; progressMap?: Map<string, number> }) {
  if (!videos.length) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-4 text-base font-bold uppercase tracking-wide text-foreground">{title}</h2>
      <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-none [scrollbar-width:none]">
        {videos.map((v) => <StreamerVideoCard key={v.id} video={v} progress={progressMap?.get(v.id)} />)}
      </div>
    </section>
  );
}
