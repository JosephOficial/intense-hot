import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bookmark, BookmarkCheck, Play, Search, Upload, Shield, Loader2 } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { STREAMER_CATEGORIES, useMyStreamerState, useStreamerCatalog, useToggleStreamer } from "@/hooks/useStreamer";
import { AccessBadge, StreamerRow, StreamerVideoCard } from "@/components/streamer/StreamerVideoCard";
import { covers, DemoVideoCard, StreamerDemoCatalog, type Cover } from "@/components/streamer/StreamerDemoCatalog";
import { buildTopTen, pickContinueWatching } from "@/components/streamer/streamerCatalog";

const TABS = [{ id: "home", label: "Início" }, { id: "new", label: "Novos" }, { id: "watched", label: "Já assistidos" }, { id: "saved", label: "Minha lista" }];

export default function Streamer() {
  const navigate = useNavigate();
  const user = useUser();
  const { data: admin } = useAdminCheck(user?.id);
  const { data: videos = [], isLoading } = useStreamerCatalog();
  const { data: me } = useMyStreamerState();
  const toggleSave = useToggleStreamer("save");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("home");
  const [category, setCategory] = useState("all");
  const [access, setAccess] = useState("all");
  const [selectedDemo, setSelectedDemo] = useState<Cover | null>(null);
  const demoKey = `streamer:demo-list:${user?.id ?? "guest"}`;
  const [demoSaved, setDemoSaved] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(demoKey) || "[]"); } catch { return []; } });
  const saveDemo = (title: string) => setDemoSaved((prev) => {
    const next = prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title];
    localStorage.setItem(demoKey, JSON.stringify(next)); return next;
  });
  const featured = videos.find((v) => v.is_featured) || videos[0];
  const filtering = !!query.trim() || category !== "all" || access !== "all";
  const q = query.trim().toLocaleLowerCase();
  const matches = (title: string, creator: string, cat: string, type: string) => (!q || `${title} ${creator}`.toLocaleLowerCase().includes(q)) && (category === "all" || category === cat) && (access === "all" || type === access);
  const filtered = videos.filter((v) => matches(v.title, v.creator?.full_name || "", v.category, v.access_type));
  const filteredDemos = covers.filter((c) => matches(c.title, c.creator, c.category, "free"));
  const byId = useMemo(() => new Map(videos.map((v) => [v.id, v])), [videos]);
  const history = me?.history || [];
  const progressMap = new Map(history.map((h) => [h.video_id, h.progress_seconds]));
  const continuing = pickContinueWatching(history, videos);
  const watched = history.map((h) => byId.get(h.video_id)).filter(Boolean) as typeof videos;
  const saved = videos.filter((v) => me?.saved.has(v.id));
  const top = buildTopTen(videos, covers);
  const renderDemo = (cover: Cover, ranked = false) => <DemoVideoCard key={cover.title} cover={cover} ranked={ranked} saved={demoSaved.includes(cover.title)} onSave={() => saveDemo(cover.title)} onSelect={() => setSelectedDemo(cover)} />;
  const demosRow = (title: string, items: Cover[]) => items.length > 0 && <section className="mt-6"><h2 className="mb-2 px-4 text-base font-bold">{title}</h2><div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">{items.map((c) => renderDemo(c))}</div></section>;

  return <div className="min-h-screen bg-background pb-28">
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 px-3 py-2 backdrop-blur-xl">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="icon" aria-label="Voltar" onClick={() => navigate(-1)} className="h-8 w-8"><ArrowLeft className="h-4 w-4" /></Button>
        <h1 className="text-lg font-black text-primary">STREAMER</h1>
        <nav aria-label="Navegação Streamer" className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">{TABS.map((t) => <Button key={t.id} size="sm" variant="ghost" aria-current={tab === t.id ? "page" : undefined} className={`h-8 px-2 text-xs ${tab === t.id ? "text-primary" : "text-muted-foreground"}`} onClick={() => { setTab(t.id); setQuery(""); setCategory("all"); setAccess("all"); }}>{t.label}</Button>)}</nav>
        <div className="ml-auto flex items-center gap-1">
          {me?.canPublish && <Button variant="ghost" size="icon" title="Minha Streamer" aria-label="Minha Streamer" onClick={() => navigate("/streamer/minha")} className="h-8 w-8"><Upload className="h-4 w-4" /></Button>}
          {admin?.isAdmin && <Button variant="ghost" size="icon" title="Painel ADM" aria-label="Painel ADM" onClick={() => navigate("/streamer/admin")} className="h-8 w-8"><Shield className="h-4 w-4" /></Button>}
        </div>
        <div className="relative order-4 w-full sm:mt-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Buscar vídeo ou criador" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar vídeo ou criador…" className="h-8 pl-9 text-xs" /></div>
      </div>
    </header>
    {isLoading ? <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div> : <>
      {tab === "home" && !filtering && (featured ? <section className="relative overflow-hidden">
        <img src={featured.thumbnail_url || "/placeholder.svg"} alt={featured.title} className="aspect-[4/3] max-h-[520px] w-full object-cover sm:aspect-[16/7]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-5 sm:px-8">
          <h2 className="max-w-xl text-3xl font-black uppercase leading-tight text-foreground sm:text-5xl">{featured.title}</h2>
          <div className="mt-2 flex items-center gap-2 text-xs"><AccessBadge video={featured} /><span>{featured.category}</span></div>
          <div className="mt-3 flex gap-2"><Button onClick={() => navigate(`/streamer/video/${featured.id}`)}><Play className="mr-2 h-4 w-4" />Assistir</Button><Button variant="secondary" onClick={() => toggleSave.mutate({ videoId: featured.id, active: !!me?.saved.has(featured.id) })}>{me?.saved.has(featured.id) ? <BookmarkCheck className="mr-2 h-4 w-4" /> : <Bookmark className="mr-2 h-4 w-4" />}Minha lista</Button></div>
          <Button variant="ghost" className="mt-2 h-auto justify-start gap-2 px-0 py-1" onClick={() => navigate(`/streamer/criador/${featured.creator_id}`)}><img src={featured.creator?.avatar_url || "/placeholder.svg"} alt="" className="h-6 w-6 rounded-full" />{featured.creator?.full_name || "Criador"}</Button>
        </div>
      </section> : <StreamerDemoCatalog heroOnly savedTitles={demoSaved} onToggleSaved={saveDemo} />)}
      <div className="flex flex-wrap gap-2 px-4 pt-3">
        <select aria-label="Categoria" value={category} onChange={(e) => setCategory(e.target.value)} className="h-8 rounded border border-input bg-background px-2 text-xs"><option value="all">Categorias</option>{STREAMER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Tipo de acesso" value={access} onChange={(e) => setAccess(e.target.value)} className="h-8 rounded border border-input bg-background px-2 text-xs"><option value="all">Todos</option><option value="free">Grátis</option><option value="paid">Pagos</option><option value="subscription">VIP</option></select>
      </div>
      {filtering ? <section className="px-4 pt-4"><h2 className="mb-3 font-bold">Resultados</h2><div className="flex flex-wrap gap-3">{filtered.map((v) => <StreamerVideoCard key={v.id} video={v} progress={progressMap.get(v.id)} />)}{filteredDemos.map((c) => renderDemo(c))}</div>{!filtered.length && !filteredDemos.length && <p className="py-10 text-sm text-muted-foreground">Nenhum vídeo encontrado.</p>}</section> : <>
        {(tab === "home" || tab === "saved") && <><StreamerRow title="Minha lista" videos={saved} empty={!demoSaved.length ? "Nenhum vídeo salvo ainda." : undefined} />{demosRow("Capas salvas", covers.filter((c) => demoSaved.includes(c.title)))}</>}
        {tab === "home" && <>
          <StreamerRow title="Continuar assistindo" videos={continuing} progressMap={progressMap} empty="Nenhum vídeo para continuar ainda." />
          <section className="mt-6"><h2 className="mb-3 px-4 text-base font-bold">Top 10 em alta na Streamer</h2><div className="flex snap-x gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">{top.map((item, i) => <div key={item.kind === "video" ? item.video.id : item.demo.title} className="relative flex shrink-0 snap-start items-start gap-0"><span aria-label={`${i + 1} em alta`} className="mt-3 w-16 shrink-0 text-center text-8xl font-black leading-none text-muted-foreground/40 sm:w-20 sm:text-9xl">{i + 1}</span>{item.kind === "video" ? <StreamerVideoCard video={item.video} ranked /> : renderDemo(item.demo, true)}</div>)}</div></section>
          <StreamerRow title="Em destaque" videos={videos.filter((v) => v.is_featured)} />
        </>}
        {(tab === "home" || tab === "new") && <><StreamerRow title="Novos vídeos" videos={videos.slice(0, 20)} />{demosRow("Novos na Streamer", [...covers].reverse())}</>}
        {(tab === "home" || tab === "watched") && <StreamerRow title="Já assistidos" videos={watched} progressMap={progressMap} empty={tab === "watched" ? "Você ainda não assistiu a nenhum vídeo." : undefined} />}
        {tab === "home" && <>{STREAMER_CATEGORIES.map((c) => <StreamerRow key={c} title={c} videos={videos.filter((v) => v.category === c)} />)}<StreamerRow title="Curtidos" videos={videos.filter((v) => me?.liked.has(v.id))} /></>}
      </>}
    </>}
    <Dialog open={!!selectedDemo} onOpenChange={(o) => { if (!o) setSelectedDemo(null); }}><DialogContent><DialogTitle>{selectedDemo?.title}</DialogTitle>{selectedDemo && <img src={selectedDemo.image} alt={selectedDemo.title} className="max-h-[45vh] w-full rounded-lg object-cover" />}<DialogDescription>Esta é uma capa demonstrativa, sem vídeo para reproduzir.</DialogDescription>{selectedDemo && <Button variant="secondary" onClick={() => saveDemo(selectedDemo.title)}>{demoSaved.includes(selectedDemo.title) ? "Remover da Minha lista" : "Salvar na Minha lista"}</Button>}</DialogContent></Dialog>
    <BottomNav />
  </div>;
}