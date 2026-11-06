import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Eye, Film, Share2, Lock, Crown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { useStreamerCatalog } from "@/hooks/useStreamer";
import { useWallet } from "@/hooks/usePromoter";
import { StreamerVideoCard } from "@/components/streamer/StreamerVideoCard";
import { PepperStoreDialog } from "@/components/promoter/PepperStoreDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const db = supabase as any;
type Period = "weekly" | "monthly" | "yearly";
const PERIODS: { key: Period; label: string; col: string; def: number }[] = [
  { key: "weekly", label: "SEMANAL", col: "weekly_peppers", def: 10 },
  { key: "monthly", label: "MENSAL", col: "monthly_peppers", def: 30 },
  { key: "yearly", label: "ANUAL", col: "yearly_peppers", def: 300 },
];
const priceOf = (plans: any, p: (typeof PERIODS)[number]) => plans?.[p.col] ?? p.def;

export default function StreamerCreator() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useUser();
  const isOwner = user?.id === id;
  const { data: catalog = [] } = useStreamerCatalog();
  const { data: wallet } = useWallet();
  const [storeOpen, setStoreOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});

  const { data: profile } = useQuery({
    queryKey: ["streamer", "creator", id],
    enabled: !!id,
    queryFn: async () => (await supabase.from("profiles").select("full_name, avatar_url, bio, username").eq("user_id", id!).maybeSingle()).data,
  });
  const { data: plans } = useQuery({
    queryKey: ["streamer", "creator-plans", id],
    enabled: !!id,
    queryFn: async () => (await db.from("streamer_creator_plans").select("*").eq("creator_id", id).maybeSingle()).data,
  });
  const { data: sub } = useQuery({
    queryKey: ["streamer", "creator-sub", id, user?.id],
    enabled: !!id && !!user && !isOwner,
    queryFn: async () => (await db.from("streamer_creator_subscriptions").select("period, expires_at").eq("creator_id", id).eq("user_id", user!.id).gt("expires_at", new Date().toISOString()).order("expires_at", { ascending: false }).limit(1).maybeSingle()).data,
  });

  const buy = useMutation({
    mutationFn: async (period: Period) => {
      const { error } = await db.rpc("buy_creator_subscription", { _creator_id: id, _period: period });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Assinatura liberada! Todos os vídeos estão disponíveis.");
      qc.invalidateQueries({ queryKey: ["streamer"] });
      qc.invalidateQueries({ queryKey: ["pepper-wallet"] });
    },
    onError: (e: any) => {
      const msg = e?.message || "Erro na compra";
      toast.error(msg);
      if (msg.includes("insuficientes")) setStoreOpen(true);
    },
  });

  const savePlans = useMutation({
    mutationFn: async () => {
      const row: any = { creator_id: id, updated_at: new Date().toISOString() };
      for (const p of PERIODS) {
        const n = parseInt(draft[p.col] ?? "", 10);
        row[p.col] = Number.isFinite(n) && n > 0 ? n : null;
      }
      const { error } = await db.from("streamer_creator_plans").upsert(row);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Planos salvos"); setEditing(false); qc.invalidateQueries({ queryKey: ["streamer", "creator-plans", id] }); },
    onError: (e: any) => toast.error(e?.message || "Erro ao salvar"),
  });

  const videos = catalog.filter((v) => v.creator_id === id);
  const views = videos.reduce((s, v) => s + v.views_count, 0);
  const offered = PERIODS;
  const locked = !isOwner && !sub;

  const share = async () => {
    const host = window.location.hostname;
    const base = host.includes("lovable.app") && !host.startsWith("id-preview") ? window.location.origin : "https://quatro2.lovable.app";
    const url = `${base}/s/${id}`;
    try {
      if (navigator.share) { await navigator.share({ title: profile?.full_name || "Streamer", url }); return; }
    } catch (e: any) { if (e?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast.success("Link copiado!"); }
    catch { window.prompt("Copie o link do perfil:", url); }
  };

  const openVideo = (videoId: string, _accessType?: string) => {
    if (locked) {
      toast.error("Assine um dos planos acima para assistir os vídeos deste perfil.");
      return;
    }
    navigate(`/streamer/video/${videoId}`);
  };

  const startEdit = () => {
    setDraft(Object.fromEntries(PERIODS.map((p) => [p.col, String(priceOf(plans, p))])));
    setEditing(true);
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="relative h-40 bg-primary/20">
        <button onClick={() => navigate(-1)} className="absolute left-3 top-3 rounded-full bg-black/50 p-2 text-white" aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></button>
        <button onClick={share} className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-3 py-2 text-xs font-semibold text-white" aria-label="Compartilhar perfil"><Share2 className="h-4 w-4" />Compartilhar</button>
      </div>
      <div className="relative z-10 -mt-14 flex flex-col items-center px-4 text-center">
        <img src={profile?.avatar_url || "/placeholder.svg"} alt="" className="h-24 w-24 rounded-full border-4 border-primary object-cover" />
        <h1 className="mt-2 text-xl font-black">{profile?.full_name || "Criador"}</h1>
        {profile?.username && <p className="text-xs text-muted-foreground">@{profile.username}</p>}
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Film className="h-3 w-3" />{videos.length} vídeos</span>
          <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{views} visualizações</span>
        </div>
        {profile?.bio && <p className="mt-2 max-w-md text-sm text-foreground/80">{profile.bio}</p>}
        <button onClick={() => navigate(`/perfil/${id}`)} className="mt-3 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold">Ver perfil no app</button>
      </div>

      <section className="mx-auto mt-6 max-w-5xl px-4">
        {isOwner ? (
          editing ? (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="mb-3 text-sm font-semibold">Preço em pimentas 🌶️ (deixe vazio para não oferecer)</p>
              <div className="grid grid-cols-3 gap-2">
                {PERIODS.map((p) => (
                  <label key={p.key} className="text-xs font-bold">
                    {p.label}
                    <Input type="number" min={1} inputMode="numeric" value={draft[p.col] ?? ""} onChange={(e) => setDraft({ ...draft, [p.col]: e.target.value })} className="mt-1" />
                  </label>
                ))}
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
                <Button onClick={() => savePlans.mutate()} disabled={savePlans.isPending}>Salvar</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {offered.map((p) => <span key={p.key} className="rounded-full border border-primary/50 px-3 py-1.5 text-xs font-bold">{p.label} · {priceOf(plans, p)} 🌶️</span>)}
              <Button size="sm" variant="secondary" onClick={startEdit}>Editar preços dos planos</Button>
            </div>
          )
        ) : sub ? (
          <p className="flex items-center justify-center gap-2 rounded-xl bg-primary/15 p-3 text-sm font-semibold">
            <Crown className="h-4 w-4 text-primary" />Assinante até {new Date(sub.expires_at).toLocaleDateString("pt-BR")}
          </p>
        ) : (
          <div>
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${offered.length}, minmax(0, 1fr))` }}>
              {offered.map((p) => (
                <Button key={p.key} disabled={buy.isPending} onClick={() => buy.mutate(p.key)} className="h-auto flex-col py-3">
                  <span className="text-sm font-black">{p.label}</span>
                  <span className="text-xs">{priceOf(plans, p)} 🌶️</span>
                </Button>
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Seu saldo: {wallet?.balance ?? 0} 🌶️ · <button className="underline" onClick={() => setStoreOpen(true)}>Comprar pimentas</button>
            </p>
          </div>
        )}
      </section>

      <div className="mx-auto mt-4 grid max-w-5xl grid-cols-2 gap-3 px-4 sm:grid-cols-4">
        {videos.map((v) => (
          <div key={v.id} className="relative">
            <StreamerVideoCard video={v} wide onOpen={() => openVideo(v.id, v.access_type)} />
            {locked && <Lock className="pointer-events-none absolute left-2 top-2 h-5 w-5 rounded bg-black/60 p-0.5 text-white" />}
          </div>
        ))}
        {!videos.length && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Nenhum vídeo publicado.</p>}
      </div>
      <PepperStoreDialog open={storeOpen} onOpenChange={setStoreOpen} />
    </div>
  );
}
