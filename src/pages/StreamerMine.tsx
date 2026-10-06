import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { ArrowLeft, Eye, Heart, Bookmark, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { compressVideoToFullHD } from "@/utils/videoCompression";
import { STREAMER_CATEGORIES, formatPrice, streamerDb, useMyStreamerState, type AccessType, type StreamerVideo } from "@/hooks/useStreamer";
import { StreamerVideoCard } from "@/components/streamer/StreamerVideoCard";

const STATUS_LABEL: Record<string, string> = { draft: "Rascunho", pending: "Aguardando aprovação", published: "Publicado", rejected: "Rejeitado", suspended: "Suspenso" };

const getVideoDuration = (file: File) => new Promise<number>((resolve) => {
  const v = document.createElement("video");
  v.preload = "metadata";
  v.onloadedmetadata = () => { resolve(Math.round(v.duration || 0)); URL.revokeObjectURL(v.src); };
  v.onerror = () => resolve(0);
  v.src = URL.createObjectURL(file);
});

export function StreamerVideoForm({ video, open, onOpenChange, isAdmin }: { video: StreamerVideo | null; open: boolean; onOpenChange: (o: boolean) => void; isAdmin?: boolean }) {
  const user = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [title, setTitle] = useState(video?.title ?? "");
  const [description, setDescription] = useState(video?.description ?? "");
  const [category, setCategory] = useState(video?.category ?? STREAMER_CATEGORIES[0]);
  const [price, setPrice] = useState(video ? String(video.price_cents / 100) : "");
  const [access, setAccess] = useState<AccessType>(video?.access_type ?? "paid");
  const [draft, setDraft] = useState(video?.status === "draft");
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const thumbPreview = thumbFile ? URL.createObjectURL(thumbFile) : video?.thumbnail_url ?? null;

  const submit = async () => {
    if (!user) return;
    if (!title.trim()) return toast({ title: "Informe o título", variant: "destructive" });
    if (!video && !videoFile) return toast({ title: "Selecione o vídeo", variant: "destructive" });
    const priceCents = access === "paid" ? Math.round(parseFloat(price.replace(",", ".")) * 100) : 0;
    if (access === "paid" && (!priceCents || priceCents < 100)) return toast({ title: "Informe um preço (mínimo R$ 1,00)", variant: "destructive" });
    const ownerId = video?.creator_id ?? user.id;
    try {
      let thumbnail_url = video?.thumbnail_url ?? null;
      if (thumbFile) {
        setStatus("Enviando capa...");
        const path = `${user.id}/streamer/${Date.now()}-${crypto.randomUUID()}.${thumbFile.name.split(".").pop() || "jpg"}`;
        const { error } = await supabase.storage.from("user-content").upload(path, thumbFile, { contentType: thumbFile.type });
        if (error) throw error;
        thumbnail_url = supabase.storage.from("user-content").getPublicUrl(path).data.publicUrl;
      }
      let video_path = video?.video_path;
      let duration_seconds = video?.duration_seconds ?? 0;
      if (videoFile) {
        setStatus("Preparando vídeo...");
        const file = await compressVideoToFullHD(videoFile, (p: number) => setStatus(`Ajustando vídeo para Full HD... ${Math.round(p)}%`));
        duration_seconds = await getVideoDuration(file);
        setStatus("Enviando vídeo...");
        const ext = file.type.includes("webm") ? "webm" : (videoFile.name.split(".").pop() || "mp4");
        video_path = `${ownerId === user.id ? user.id : ownerId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("streamer-videos").upload(video_path, file, { contentType: file.type });
        if (error) throw error;
      }
      setStatus("Salvando...");
      const payload: any = {
        title: title.trim().slice(0, 120), description: description.trim() || null, category, price_cents: priceCents,
        access_type: access, thumbnail_url, video_path, duration_seconds,
        status: isAdmin ? (draft ? "draft" : "published") : draft ? "draft" : "pending",
      };
      const { error } = video
        ? await streamerDb.from("streamer_videos").update(payload).eq("id", video.id)
        : await streamerDb.from("streamer_videos").insert({ ...payload, creator_id: user.id });
      if (error) throw error;
      toast({ title: video ? "Vídeo atualizado" : "Vídeo enviado!", description: draft ? "Salvo como rascunho." : isAdmin ? "Publicado na Streamer." : "Aguardando aprovação do ADM." });
      qc.invalidateQueries({ queryKey: ["streamer"] });
      onOpenChange(false);
    } catch (e: any) {
      const msg = String(e?.message || e);
      toast({ title: "Erro ao salvar", description: /payload|too large|exceeded/i.test(msg) ? "O arquivo é muito grande. Envie um vídeo mais curto." : /security|policy/i.test(msg) ? "Você não tem permissão para publicar na Streamer." : msg, variant: "destructive" });
    } finally { setStatus(""); }
  };

  const preview: StreamerVideo = {
    ...(video ?? ({} as StreamerVideo)), id: video?.id ?? "preview", title: title || "TÍTULO DO VÍDEO", thumbnail_url: thumbPreview,
    access_type: access, price_cents: Math.round(parseFloat(price.replace(",", ".") || "0") * 100), duration_seconds: video?.duration_seconds ?? 0,
    creator: { full_name: "Você", avatar_url: null, username: null },
  } as StreamerVideo;

  return (
    <Dialog open={open} onOpenChange={(o) => !status && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto bg-card-soft">
        <DialogTitle className="text-lg font-black uppercase">{video ? "Editar vídeo" : "Publicar vídeo"}</DialogTitle>
        <div className="space-y-3">
          <label className="block text-xs font-semibold">Título do vídeo *<Input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: UMA NOITE INESQUECÍVEL" className="mt-1" /></label>
          <label className="block text-xs font-semibold">Descrição<Textarea value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} className="mt-1" /></label>
          <label className="block text-xs font-semibold">Capa do vídeo<Input type="file" accept="image/*" onChange={(e) => setThumbFile(e.target.files?.[0] ?? null)} className="mt-1" /></label>
          <label className="block text-xs font-semibold">Vídeo {video ? "(deixe vazio para manter)" : "*"}<Input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)} className="mt-1" /></label>
          <label className="block text-xs font-semibold">Categoria
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              {STREAMER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <div>
            <p className="text-xs font-semibold">Tipo de acesso</p>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {([["paid", "Pago"], ["subscription", "Assinatura"], ["free", "Gratuito"]] as const).map(([id, l]) => (
                <button key={id} type="button" onClick={() => setAccess(id)} className={`rounded-lg border py-2 text-xs font-semibold ${access === id ? "border-primary bg-primary/15 text-primary" : "border-white/15"}`}>{l}</button>
              ))}
            </div>
          </div>
          {access === "paid" && <label className="block text-xs font-semibold">Preço (R$)<Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="19,90" className="mt-1" /></label>}
          <div>
            <p className="text-xs font-semibold">Visibilidade</p>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setDraft(false)} className={`rounded-lg border py-2 text-xs font-semibold ${!draft ? "border-primary bg-primary/15 text-primary" : "border-white/15"}`}>Publicado</button>
              <button type="button" onClick={() => setDraft(true)} className={`rounded-lg border py-2 text-xs font-semibold ${draft ? "border-primary bg-primary/15 text-primary" : "border-white/15"}`}>Rascunho</button>
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">Prévia na Streamer</p>
            <div className="pointer-events-none w-40"><StreamerVideoCard video={preview} wide /></div>
          </div>
          <button onClick={submit} disabled={!!status} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">
            {status ? <><Loader2 className="h-4 w-4 animate-spin" />{status}</> : video ? "SALVAR ALTERAÇÕES" : "ENVIAR VÍDEO"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function StreamerMine() {
  const navigate = useNavigate();
  const user = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: me, isLoading: meLoading } = useMyStreamerState();
  const [editing, setEditing] = useState<StreamerVideo | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const { data: videos = [] } = useQuery({
    queryKey: ["streamer", "mine", user?.id],
    enabled: !!user?.id,
    queryFn: async () => ((await streamerDb.from("streamer_videos").select("*").eq("creator_id", user!.id).order("created_at", { ascending: false })).data || []) as StreamerVideo[],
  });
  const { data: sales = [] } = useQuery({
    queryKey: ["streamer", "mine-sales", user?.id, videos.length],
    enabled: videos.length > 0,
    queryFn: async () => ((await streamerDb.from("streamer_video_purchases").select("video_id, amount_cents, payment_status").in("video_id", videos.map((v) => v.id))).data || []) as any[],
  });

  const remove = async (v: StreamerVideo) => {
    if (!confirm(`Excluir "${v.title}"?`)) return;
    await supabase.storage.from("streamer-videos").remove([v.video_path]);
    const { error } = await streamerDb.from("streamer_videos").delete().eq("id", v.id);
    if (error) return toast({ title: "Erro", description: error.message, variant: "destructive" });
    qc.invalidateQueries({ queryKey: ["streamer"] });
  };

  if (meLoading) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!me?.canPublish) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center text-muted-foreground">
      <p>Você ainda não tem permissão para publicar na Streamer.</p>
      <button className="text-primary" onClick={() => navigate("/streamer")}>Voltar</button>
    </div>
  );

  const paidSales = sales.filter((s) => s.payment_status === "paid");
  const revenue = paidSales.reduce((s, x) => s + x.amount_cents, 0);
  const totals = videos.reduce((a, v) => ({ views: a.views + v.views_count, likes: a.likes + v.likes_count, saves: a.saves + v.saves_count }), { views: 0, likes: 0, saves: 0 });

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="sticky top-0 z-30 flex items-center gap-2 bg-background/80 px-3 py-3 backdrop-blur-xl">
        <button onClick={() => navigate(-1)} className="rounded-full p-2 hover:bg-white/10" aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="text-lg font-black tracking-wide">MINHA STREAMER</h1>
        <button onClick={() => { setEditing(null); setFormOpen(true); }} className="ml-auto flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"><Plus className="h-4 w-4" />PUBLICAR VÍDEO</button>
      </header>
      <div className="mx-auto max-w-3xl px-4">
        <div className="grid grid-cols-4 gap-2 text-center">
          {[["Visualizações", totals.views], ["Curtidas", totals.likes], ["Salvos", totals.saves], ["Receita", formatPrice(revenue)]].map(([l, v]) => (
            <div key={l as string} className="rounded-xl border border-white/10 bg-card-soft p-2"><p className="text-sm font-black text-primary">{v}</p><p className="text-[10px] text-muted-foreground">{l}</p></div>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {videos.map((v) => {
            const sold = paidSales.filter((s) => s.video_id === v.id).length;
            return (
              <div key={v.id} className="flex gap-3 rounded-xl border border-white/10 bg-card-soft p-2">
                <img src={v.thumbnail_url || "/placeholder.svg"} alt="" className="h-20 w-16 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold uppercase">{v.title}</p>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${v.status === "published" ? "bg-emerald-500/20 text-emerald-400" : v.status === "pending" ? "bg-amber-500/20 text-amber-400" : v.status === "draft" ? "bg-white/10" : "bg-destructive/20 text-destructive"}`}>{STATUS_LABEL[v.status]}</span>
                  <div className="mt-1 flex gap-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{v.views_count}</span>
                    <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{v.likes_count}</span>
                    <span className="flex items-center gap-1"><Bookmark className="h-3 w-3" />{v.saves_count}</span>
                    <span>{v.access_type === "paid" ? `${formatPrice(v.price_cents)} · ${sold} vendas` : v.access_type === "free" ? "Grátis" : "Assinatura"}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => { setEditing(v); setFormOpen(true); }} className="rounded-full bg-white/10 p-2" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(v)} className="rounded-full bg-destructive/20 p-2 text-destructive" aria-label="Excluir"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })}
          {!videos.length && <p className="py-12 text-center text-sm text-muted-foreground">Você ainda não publicou vídeos.</p>}
        </div>
      </div>
      {formOpen && <StreamerVideoForm key={editing?.id ?? "new"} video={editing} open={formOpen} onOpenChange={setFormOpen} />}
    </div>
  );
}
