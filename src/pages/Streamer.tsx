import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bookmark, BookmarkCheck, Play, Search, Upload, Shield, Loader2, Clapperboard } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { Input } from "@/components/ui/input";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { STREAMER_CATEGORIES, useMyStreamerState, useStreamerCatalog, useToggleStreamer } from "@/hooks/useStreamer";
import { AccessBadge, StreamerRow, StreamerVideoCard } from "@/components/streamer/StreamerVideoCard";

const ACCESS_FILTERS = [
  { id: "all", label: "Todos" },
  { id: "free", label: "Grátis" },
  { id: "paid", label: "Pagos" },
  { id: "subscription", label: "VIP" },
];

export default function Streamer() {
  const navigate = useNavigate();
  const user = useUser();
  const { data: admin } = useAdminCheck(user?.id);
  const { data: videos = [], isLoading } = useStreamerCatalog();
  const { data: me } = useMyStreamerState();
  const toggleSave = useToggleStreamer("save");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [access, setAccess] = useState("all");

  const featured = useMemo(() => videos.find((v) => v.is_featured) || videos[0], [videos]);
  const filtering = query.trim() !== "" || category !== "all" || access !== "all";
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) =>
      (!q || v.title.toLowerCase().includes(q) || v.creator?.full_name?.toLowerCase().includes(q)) &&
      (category === "all" || v.category === category) &&
      (access === "all" || v.access_type === access));
  }, [videos, query, category, access]);

  const byId = useMemo(() => new Map(videos.map((v) => [v.id, v])), [videos]);
  const progressMap = useMemo(() => new Map((me?.history || []).map((h) => [h.video_id, h.progress_seconds])), [me]);
  const continueWatching = (me?.history || []).filter((h) => !h.completed && h.progress_seconds > 5).map((h) => byId.get(h.video_id)!).filter(Boolean);
  const recent = (me?.history || []).map((h) => byId.get(h.video_id)!).filter(Boolean);
  const liked = videos.filter((v) => me?.liked.has(v.id));
  const saved = videos.filter((v) => me?.saved.has(v.id));
  const mostViewed = [...videos].sort((a, b) => b.views_count - a.views_count).slice(0, 20);
  const isSaved = featured ? me?.saved.has(featured.id) : false;

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="sticky top-0 z-30 flex items-center gap-2 bg-background/80 px-3 py-3 backdrop-blur-xl">
        <button onClick={() => navigate(-1)} className="rounded-full p-2 hover:bg-white/10" aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="flex items-center gap-2 text-lg font-black tracking-[0.2em] text-primary"><Clapperboard className="h-5 w-5" />STREAMER</h1>
        <div className="ml-auto flex gap-1">
          {me?.canPublish && (
            <button onClick={() => navigate("/streamer/minha")} className="flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary"><Upload className="h-4 w-4" />Minha Streamer</button>
          )}
          {admin?.isAdmin && (
            <button onClick={() => navigate("/streamer/admin")} className="rounded-full bg-white/10 p-2" aria-label="Painel ADM"><Shield className="h-4 w-4" /></button>
          )}
        </div>
      </header>

      {isLoading ? (
        <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : !videos.length ? (
        <div className="px-6 py-24 text-center text-muted-foreground">
          <Clapperboard className="mx-auto mb-3 h-12 w-12 text-primary/60" />
          <p className="font-semibold text-foreground">Nenhum vídeo publicado ainda</p>
          <p className="mt-1 text-sm">Em breve novos conteúdos exclusivos por aqui.</p>
        </div>
      ) : (
        <>
          {featured && !filtering && (
            <section className="relative mx-3 overflow-hidden rounded-2xl border border-white/10">
              <div className="aspect-[4/5] sm:aspect-[16/7]">
                {featured.thumbnail_url && <img src={featured.thumbnail_url} alt={featured.title} className="h-full w-full object-cover" />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <button onClick={() => navigate(`/streamer/criador/${featured.creator_id}`)} className="mb-2 flex items-center gap-2">
                  <img src={featured.creator?.avatar_url || "/placeholder.svg"} alt="" className="h-9 w-9 rounded-full border-2 border-primary object-cover" />
                  <span className="text-sm font-semibold text-white">{featured.creator?.full_name}</span>
                </button>
                <h2 className="text-3xl font-black uppercase leading-none tracking-tight text-white sm:text-5xl">{featured.title}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/70">
                  <span className="rounded border border-white/30 px-1.5">{featured.category}</span>
                  <span>{featured.views_count} visualizações</span>
                  <AccessBadge video={featured} />
                </div>
                {featured.description && <p className="mt-2 line-clamp-2 max-w-xl text-sm text-white/80">{featured.description}</p>}
                <div className="mt-4 flex gap-2">
                  <button onClick={() => navigate(`/streamer/video/${featured.id}`)} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/40"><Play className="h-4 w-4 fill-current" />ASSISTIR</button>
                  <button onClick={() => toggleSave.mutate({ videoId: featured.id, active: !!isSaved })} className="flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur">
                    {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}{isSaved ? "SALVO" : "SALVAR"}
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="mt-4 space-y-2 px-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar vídeo ou criador..." className="rounded-full pl-9" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {[{ id: "all", label: "Categorias" }, ...STREAMER_CATEGORIES.map((c) => ({ id: c, label: c }))].map((c) => (
                <button key={c.id} onClick={() => setCategory(c.id)} className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${category === c.id ? "bg-primary text-primary-foreground" : "bg-white/10 text-foreground"}`}>{c.label}</button>
              ))}
            </div>
            <div className="flex gap-2">
              {ACCESS_FILTERS.map((a) => (
                <button key={a.id} onClick={() => setAccess(a.id)} className={`rounded-full border px-3 py-1 text-xs ${access === a.id ? "border-primary text-primary" : "border-white/15 text-muted-foreground"}`}>{a.label}</button>
              ))}
            </div>
          </div>

          {filtering ? (
            <div className="grid grid-cols-2 gap-3 px-4 pt-4 sm:grid-cols-4 lg:grid-cols-6">
              {filtered.map((v) => <StreamerVideoCard key={v.id} video={v} wide progress={progressMap.get(v.id)} />)}
              {!filtered.length && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Nenhum vídeo encontrado.</p>}
            </div>
          ) : (
            <>
              <StreamerRow title="Continue assistindo" videos={continueWatching} progressMap={progressMap} />
              <StreamerRow title="Em destaque" videos={videos.filter((v) => v.is_featured)} />
              <StreamerRow title="Novos vídeos" videos={videos.slice(0, 20)} />
              <StreamerRow title="Mais vistos" videos={mostViewed} />
              {STREAMER_CATEGORIES.map((c) => <StreamerRow key={c} title={c} videos={videos.filter((v) => v.category === c)} />)}
              <StreamerRow title="Assistidos recentemente" videos={recent} progressMap={progressMap} />
              <StreamerRow title="Curtidos" videos={liked} />
              <StreamerRow title="Salvos" videos={saved} />
            </>
          )}
        </>
      )}
      <BottomNav />
    </div>
  );
}
