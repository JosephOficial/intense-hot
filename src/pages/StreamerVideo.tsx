import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bookmark, BookmarkCheck, Eye, Heart, Loader2, Lock, Play } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { getPlayableUrl, registerView, saveProgress, useMyStreamerState, useStreamerCatalog, useStreamerVideo, useToggleStreamer } from "@/hooks/useStreamer";
import { AccessBadge, StreamerRow } from "@/components/streamer/StreamerVideoCard";
import { StreamerPaywall } from "@/components/streamer/StreamerPaywall";
import { useQueryClient } from "@tanstack/react-query";

export default function StreamerVideoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useUser();
  const { data: video, isLoading } = useStreamerVideo(id);
  const { data: me, refetch: refetchMe } = useMyStreamerState();
  const { data: catalog = [] } = useStreamerCatalog();
  const like = useToggleStreamer("like");
  const save = useToggleStreamer("save");
  const [src, setSrc] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(0);
  const qc = useQueryClient();
  const latestPlayback = useRef({ user, video });
  latestPlayback.current = { user, video };
  const persistPlayback = (el: HTMLVideoElement | null) => {
    const current = latestPlayback.current;
    if (!el || !current.user || !current.video || el.currentTime <= 0) return;
    saveProgress(current.user.id, current.video.id, el.currentTime, Number.isFinite(el.duration) ? el.duration : current.video.duration_seconds)
      .then(() => qc.invalidateQueries({ queryKey: ["streamer", "me", current.user?.id] }));
  };
  useEffect(() => {
    const el = videoRef.current;
    return () => persistPlayback(el);
  }, [src]);

  useEffect(() => { setSrc(null); }, [id]);

  const watch = async () => {
    if (!video) return;
    setChecking(true);
    try {
      const url = await getPlayableUrl(video);
      if (!url) { setPaywall(true); return; }
      setSrc(url);
      registerView(video.id);
    } finally { setChecking(false); }
  };

  const onLoaded = () => {
    const h = me?.history.find((x) => x.video_id === video?.id);
    if (h && !h.completed && videoRef.current) videoRef.current.currentTime = h.progress_seconds;
    videoRef.current?.play().catch(() => {});
  };

  const onTime = () => {
    const el = videoRef.current;
    if (!el || !user || !video) return;
    if (Math.abs(el.currentTime - lastSaved.current) > 10) {
      lastSaved.current = el.currentTime;
      saveProgress(user.id, video.id, el.currentTime, el.duration || video.duration_seconds);
    }
  };

  if (isLoading) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!video) return <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-muted-foreground"><p>Vídeo indisponível.</p><button className="text-primary" onClick={() => navigate("/streamer")}>Voltar à Streamer</button></div>;

  const liked = me?.liked.has(video.id);
  const saved = me?.saved.has(video.id);
  const related = catalog.filter((v) => v.id !== video.id && (v.category === video.category || v.creator_id === video.creator_id)).slice(0, 15);

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="relative bg-black">
        <button onClick={() => navigate(-1)} className="absolute left-3 top-3 z-20 rounded-full bg-black/60 p-2 text-white" aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></button>
        {src ? (
          <video ref={videoRef} src={src} controls playsInline controlsList="nodownload" onContextMenu={(e) => e.preventDefault()} onLoadedMetadata={onLoaded} onTimeUpdate={onTime} onPause={() => persistPlayback(videoRef.current)} onEnded={() => persistPlayback(videoRef.current)} className="aspect-video w-full bg-black" />
        ) : (
          <button onClick={watch} className="relative block aspect-video w-full">
            {video.thumbnail_url && <img src={video.thumbnail_url} alt={video.title} className="h-full w-full object-cover" />}
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary shadow-xl shadow-primary/50">
                {checking ? <Loader2 className="h-7 w-7 animate-spin text-primary-foreground" /> : <Play className="ml-1 h-7 w-7 fill-current text-primary-foreground" />}
              </span>
            </div>
          </button>
        )}
      </div>

      <div className="mx-auto max-w-3xl px-4 pt-4">
        <div className="flex items-center gap-2"><AccessBadge video={video} /><span className="text-xs text-muted-foreground">{video.category}</span></div>
        <h1 className="mt-2 text-2xl font-black uppercase leading-tight tracking-tight">{video.title}</h1>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{video.views_count}</span>
          <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{video.likes_count}</span>
          <span className="flex items-center gap-1"><Bookmark className="h-3 w-3" />{video.saves_count}</span>
          {video.published_at && <span>{new Date(video.published_at).toLocaleDateString("pt-BR")}</span>}
        </div>

        <div className="mt-4 flex gap-2">
          {!src && (
            <button onClick={watch} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-bold text-primary-foreground">
              {video.access_type === "free" ? <Play className="h-4 w-4 fill-current" /> : <Lock className="h-4 w-4" />}ASSISTIR
            </button>
          )}
          <button onClick={() => like.mutate({ videoId: video.id, active: !!liked })} className={`flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-semibold ${liked ? "bg-primary/20 text-primary" : "bg-white/10"}`}>
            <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />Curtir
          </button>
          <button onClick={() => save.mutate({ videoId: video.id, active: !!saved })} className={`flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-semibold ${saved ? "bg-primary/20 text-primary" : "bg-white/10"}`}>
            {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}Salvar
          </button>
        </div>

        <button onClick={() => navigate(`/streamer/criador/${video.creator_id}`)} className="mt-5 flex w-full items-center gap-3 rounded-xl border border-white/10 bg-card-soft p-3 text-left">
          <img src={video.creator?.avatar_url || "/placeholder.svg"} alt="" className="h-11 w-11 rounded-full border-2 border-primary object-cover" />
          <div><p className="font-semibold">{video.creator?.full_name}</p><p className="text-xs text-muted-foreground">Ver todos os vídeos</p></div>
        </button>

        {video.description && <p className="mt-4 whitespace-pre-line text-sm text-foreground/80">{video.description}</p>}
      </div>

      <StreamerRow title="Você também pode gostar" videos={related} />

      <StreamerPaywall video={video} open={paywall} onOpenChange={setPaywall} purchaseStatus={me?.purchases.get(video.id)}
        onUnlocked={async () => { setPaywall(false); await refetchMe(); watch(); }} />
    </div>
  );
}
