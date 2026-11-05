import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccessBadge } from "@/components/streamer/StreamerVideoCard";
import { getPreviewUrl, useMyStreamerState, useToggleStreamer, type StreamerVideo } from "@/hooks/useStreamer";

/** Top showcase: plays each video (with sound control) and slides to the next one when it ends. */
export function StreamerHero({ videos }: { videos: StreamerVideo[] }) {
  const navigate = useNavigate();
  const { data: me } = useMyStreamerState();
  const toggleSave = useToggleStreamer("save");
  const [index, setIndex] = useState(0);
  const [src, setSrc] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);
  const video = videos[index % videos.length];
  const next = () => setIndex((i) => (i + 1) % videos.length);
  const prev = () => setIndex((i) => (i - 1 + videos.length) % videos.length);

  useEffect(() => {
    let live = true;
    setSrc(null);
    getPreviewUrl(video).then((url) => { if (live) setSrc(url); });
    return () => { live = false; };
  }, [video?.id]);

  // Locked videos have no playable URL: show the cover and move on after 8s.
  useEffect(() => {
    if (src || videos.length < 2) return;
    const t = setTimeout(next, 8000);
    return () => clearTimeout(t);
  }, [src, video?.id, videos.length]);

  useEffect(() => { if (ref.current) ref.current.muted = muted; }, [muted, src]);

  if (!video) return null;
  const saved = !!me?.saved.has(video.id);
  return <section className="relative overflow-hidden">
    <div className="relative aspect-[4/3] max-h-[520px] w-full sm:aspect-[16/7]">
      <img key={video.id} src={video.thumbnail_url || "/placeholder.svg"} alt={video.title} className="absolute inset-0 h-full w-full animate-fade-in object-cover" />
      {src && <video key={src} ref={ref} src={src} autoPlay playsInline muted={muted} onEnded={() => (videos.length > 1 ? next() : ref.current?.play())} className="absolute inset-0 h-full w-full animate-fade-in object-cover" />}
    </div>
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
    {src && <Button size="icon" variant="secondary" className="absolute right-3 top-3 h-9 w-9 rounded-full" aria-label={muted ? "Ativar som" : "Silenciar"} onClick={() => setMuted(!muted)}>{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</Button>}
    {videos.length > 1 && <>
      <Button size="icon" variant="ghost" aria-label="Vídeo anterior" onClick={prev} className="absolute left-1 top-1/3 h-9 w-9 rounded-full bg-background/40"><ChevronLeft className="h-5 w-5" /></Button>
      <Button size="icon" variant="ghost" aria-label="Próximo vídeo" onClick={next} className="absolute right-1 top-1/3 h-9 w-9 rounded-full bg-background/40"><ChevronRight className="h-5 w-5" /></Button>
    </>}
    <div className="absolute inset-x-0 bottom-0 px-4 pb-5 sm:px-8">
      <h2 className="max-w-xl text-3xl font-black uppercase leading-tight text-foreground sm:text-5xl">{video.title}</h2>
      <div className="mt-2 flex items-center gap-2 text-xs"><AccessBadge video={video} /><span>{video.category}</span></div>
      <div className="mt-3 flex gap-2"><Button onClick={() => navigate(`/streamer/video/${video.id}`)}><Play className="mr-2 h-4 w-4" />Assistir</Button><Button variant="secondary" onClick={() => toggleSave.mutate({ videoId: video.id, active: saved })}>{saved ? <BookmarkCheck className="mr-2 h-4 w-4" /> : <Bookmark className="mr-2 h-4 w-4" />}Minha lista</Button></div>
      <Button variant="ghost" className="mt-2 h-auto justify-start gap-2 px-0 py-1" onClick={() => navigate(`/streamer/criador/${video.creator_id}`)}><img src={video.creator?.avatar_url || "/placeholder.svg"} alt="" className="h-6 w-6 rounded-full" />{video.creator?.full_name || "Criador"}</Button>
      {videos.length > 1 && <div className="mt-2 flex gap-1">{videos.map((v, i) => <span key={v.id} className={`h-1 rounded-full transition-all ${i === index ? "w-5 bg-primary" : "w-2 bg-muted-foreground/50"}`} />)}</div>}
    </div>
  </section>;
}
