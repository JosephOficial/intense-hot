import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Crown, Play, Volume2, VolumeX, Bookmark, BookmarkCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration, formatPrice, getPreviewUrl, useMyStreamerState, useToggleStreamer, type StreamerVideo } from "@/hooks/useStreamer";

export function AccessBadge({ video }: { video: StreamerVideo }) {
  if (video.access_type === "free") return <span className="rounded bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">GRÁTIS</span>;
  if (video.access_type === "subscription") return <span className="flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-[10px] font-bold text-secondary-foreground"><Crown className="h-3 w-3" />VIP</span>;
  return <span className="flex items-center gap-1 rounded bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground"><Lock className="h-3 w-3" />{formatPrice(video.price_cents)}</span>;
}

export const StreamerVideoCard = memo(function StreamerVideoCard({ video, progress, wide, ranked, onOpen }: { video: StreamerVideo; progress?: number; wide?: boolean; ranked?: boolean; onOpen?: () => void }) {
  const navigate = useNavigate();
  const { data: me } = useMyStreamerState();
  const save = useToggleStreamer("save");
  const [previewing, setPreviewing] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const saved = !!me?.saved.has(video.id);
  useEffect(() => {
    if (!previewing) return;
    let live = true;
    const timeout = setTimeout(() => { getPreviewUrl(video).then((url) => { if (live) setSrc(url); }); }, 300);
    return () => { live = false; clearTimeout(timeout); setSrc(null); setMuted(true); };
  }, [previewing, video.id]);
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) setPreviewing(false); });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={container} onMouseEnter={() => { if (matchMedia("(hover: hover)").matches) setPreviewing(true); }} onMouseLeave={() => setPreviewing(false)}
      className={`group shrink-0 snap-start ${wide ? "w-full" : ranked ? "w-[116px] sm:w-[140px]" : "w-[230px] sm:w-[270px]"}`}>
      <div className={`relative overflow-hidden rounded-lg border border-border bg-card-soft ${ranked ? "aspect-[3/4]" : "aspect-video"}`}>
        <Button variant="ghost" aria-label={`Assistir ${video.title}`} onClick={() => (onOpen ? onOpen() : navigate(`/streamer/video/${video.id}`))} className="absolute inset-0 h-full w-full p-0">
          {video.thumbnail_url ? <img src={video.thumbnail_url} alt={video.title} loading="lazy" className="h-full w-full object-cover" /> : <Play className="h-10 w-10 text-primary" />}
        </Button>
        {previewing && src && <video ref={ref} src={src} muted={muted} autoPlay playsInline preload="none" onClick={() => (onOpen ? onOpen() : navigate(`/streamer/video/${video.id}`))} onTimeUpdate={() => { if (ref.current && ref.current.currentTime >= 7) ref.current.currentTime = 0; }} className="absolute inset-0 h-full w-full cursor-pointer object-cover" />}
        <div className="pointer-events-none absolute bottom-2 left-2"><AccessBadge video={video} /></div>
        <div className="absolute right-1 top-1 flex gap-1">
          <Button size="icon" variant="secondary" className="h-7 w-7" title={saved ? "Remover da Minha lista" : "Salvar na Minha lista"} aria-label={`${saved ? "Remover" : "Salvar"} ${video.title}`} disabled={save.isPending} onClick={() => save.mutate({ videoId: video.id, active: saved })}>{saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}</Button>
          <Button size="icon" variant="secondary" className="h-7 w-7" title={previewing ? "Fechar prévia" : "Ver prévia"} aria-label={`${previewing ? "Fechar" : "Ver"} prévia de ${video.title}`} onClick={() => setPreviewing(!previewing)}>{previewing ? <X className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>
          {src && previewing && <Button size="icon" variant="secondary" className="h-7 w-7" title={muted ? "Ativar áudio" : "Silenciar"} aria-label={muted ? "Ativar áudio da prévia" : "Silenciar prévia"} onClick={() => setMuted(!muted)}>{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</Button>}
        </div>
        {previewing && !src && <span className="pointer-events-none absolute bottom-8 left-2 rounded bg-background/80 px-2 text-[10px] text-foreground">{video.access_type === "free" ? "Preparando prévia…" : "Prévia disponível com acesso ao vídeo"}</span>}
        {typeof progress === "number" && progress > 0 && <progress aria-label="Progresso assistido" value={progress} max={Math.max(video.duration_seconds, progress + 1)} className="absolute inset-x-0 bottom-0 h-1 w-full accent-primary" />}
      </div>
      <Button variant="ghost" onClick={() => navigate(`/streamer/criador/${video.creator_id}`)} className="mt-1 h-auto w-full justify-start gap-1.5 px-0 py-1 text-left">
        <img src={video.creator?.avatar_url || "/placeholder.svg"} alt="" className="h-6 w-6 shrink-0 rounded-full border border-primary object-cover" />
        <span className="truncate text-[11px] font-semibold">{video.creator?.full_name || "Criador"}</span>
      </Button>
      <p className="line-clamp-2 text-xs font-bold">{video.title}</p>
      {video.duration_seconds > 0 && <p className="text-[10px] text-muted-foreground">{formatDuration(video.duration_seconds)}</p>}
    </div>
  );
});

export function StreamerRow({ title, videos, progressMap, empty }: { title: string; videos: StreamerVideo[]; progressMap?: Map<string, number>; empty?: string }) {
  if (!videos.length && !empty) return null;
  return <section className="mt-6"><h2 className="mb-2 px-4 text-base font-bold text-foreground">{title}</h2>{!videos.length ? <p className="px-4 py-3 text-sm text-muted-foreground">{empty}</p> : <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">{videos.map((v) => <StreamerVideoCard key={v.id} video={v} progress={progressMap?.get(v.id)} />)}</div>}</section>;
}