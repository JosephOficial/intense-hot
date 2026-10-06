import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { ArrowLeft, Check, Loader2, Pencil, Star, Trash2, X, Ban, UserPlus, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { formatPrice, streamerDb, type StreamerVideo } from "@/hooks/useStreamer";
import { StreamerVideoForm } from "./StreamerMine";

const TABS = [
  { id: "pending", label: "Aguardando" },
  { id: "published", label: "Publicados" },
  { id: "rejected", label: "Rejeitados" },
  { id: "suspended", label: "Suspensos" },
  { id: "all", label: "Todos" },
];

export default function StreamerAdmin() {
  const navigate = useNavigate();
  const user = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: admin, isLoading: adminLoading } = useAdminCheck(user?.id);
  const [section, setSection] = useState<"videos" | "users" | "sales">("videos");
  const [tab, setTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<StreamerVideo | null>(null);

  const enabled = !!admin?.isAdmin;
  const { data: videos = [] } = useQuery({
    queryKey: ["streamer", "admin-videos"], enabled,
    queryFn: async () => ((await streamerDb.from("streamer_videos").select("*").order("created_at", { ascending: false })).data || []) as StreamerVideo[],
  });
  const { data: perms = [] } = useQuery({
    queryKey: ["streamer", "admin-perms"], enabled,
    queryFn: async () => ((await streamerDb.from("streamer_permissions").select("*").order("granted_at", { ascending: false })).data || []) as any[],
  });
  const { data: purchases = [] } = useQuery({
    queryKey: ["streamer", "admin-purchases"], enabled,
    queryFn: async () => ((await streamerDb.from("streamer_video_purchases").select("*").order("purchased_at", { ascending: false })).data || []) as any[],
  });
  const userIds = useMemo(() => [...new Set([...videos.map((v) => v.creator_id), ...perms.map((p) => p.user_id), ...purchases.map((p) => p.user_id)])], [videos, perms, purchases]);
  const { data: profiles = [] } = useQuery({
    queryKey: ["streamer", "admin-profiles", userIds.join(",")], enabled: enabled && userIds.length > 0,
    queryFn: async () => (await supabase.from("profiles").select("user_id, full_name, avatar_url, username").in("user_id", userIds)).data || [],
  });
  const { data: searchResults = [] } = useQuery({
    queryKey: ["streamer", "admin-search", search], enabled: enabled && search.trim().length >= 2,
    queryFn: async () => (await supabase.from("profiles").select("user_id, full_name, avatar_url, username").or(`full_name.ilike.%${search.trim()}%,username.ilike.%${search.trim()}%`).limit(10)).data || [],
  });
  const pmap = new Map(profiles.map((p) => [p.user_id, p]));
  const vmap = new Map(videos.map((v) => [v.id, v]));

  if (adminLoading) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!admin?.isAdmin) return <Navigate to="/streamer" replace />;

  const refresh = () => qc.invalidateQueries({ queryKey: ["streamer"] });
  const run = async (p: Promise<{ error: any }>, ok: string) => {
    const { error } = await p;
    if (error) toast({ title: "Erro", description: error.message, variant: "destructive" }); else { toast({ title: ok }); refresh(); }
  };
  const setStatus = (v: StreamerVideo, status: string) => run(streamerDb.from("streamer_videos").update({ status }).eq("id", v.id), "Status atualizado");
  const del = async (v: StreamerVideo) => {
    if (!confirm(`Excluir "${v.title}"?`)) return;
    await supabase.storage.from("streamer-videos").remove([v.video_path]);
    run(streamerDb.from("streamer_videos").delete().eq("id", v.id), "Vídeo excluído");
  };
  const grant = (uid: string) => run(streamerDb.from("streamer_permissions").upsert({ user_id: uid, can_publish: true, granted_by: user!.id, granted_at: new Date().toISOString() }), "Permissão concedida");
  const revoke = (uid: string) => run(streamerDb.from("streamer_permissions").delete().eq("user_id", uid), "Permissão retirada");
  const confirmSale = (id: string) => run(streamerDb.from("streamer_video_purchases").update({ payment_status: "paid", paid_at: new Date().toISOString() }).eq("id", id), "Compra confirmada");

  const list = videos.filter((v) => tab === "all" || v.status === tab);
  const paid = purchases.filter((p) => p.payment_status === "paid");

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="sticky top-0 z-30 bg-background/80 px-3 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="rounded-full p-2 hover:bg-white/10" aria-label="Voltar"><ArrowLeft className="h-5 w-5" /></button>
          <h1 className="text-lg font-black tracking-wide">ADM · STREAMER</h1>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {([["videos", "Vídeos"], ["users", "Autorizados"], ["sales", "Monetização"]] as const).map(([id, l]) => (
            <button key={id} onClick={() => setSection(id)} className={`rounded-full py-1.5 text-xs font-bold ${section === id ? "bg-primary text-primary-foreground" : "bg-white/10"}`}>{l}</button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4">
        {section === "videos" && (
          <>
            <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
              {TABS.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-full border px-3 py-1 text-xs ${tab === t.id ? "border-primary text-primary" : "border-white/15 text-muted-foreground"}`}>
                  {t.label} ({t.id === "all" ? videos.length : videos.filter((v) => v.status === t.id).length})
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {list.map((v) => (
                <div key={v.id} className="rounded-xl border border-white/10 bg-card-soft p-2">
                  <div className="flex gap-3">
                    <img src={v.thumbnail_url || "/placeholder.svg"} alt="" className="h-20 w-16 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold uppercase">{v.title}</p>
                      <p className="text-xs text-muted-foreground">{pmap.get(v.creator_id)?.full_name ?? "—"} · {v.category}</p>
                      <p className="text-xs text-muted-foreground">{v.access_type === "paid" ? formatPrice(v.price_cents) : v.access_type === "free" ? "Grátis" : "Assinatura"} · {v.views_count} views · {v.status}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button onClick={() => navigate(`/streamer/video/${v.id}`)} className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs"><Eye className="h-3 w-3" />Ver</button>
                    {v.status !== "published" && <button onClick={() => setStatus(v, "published")} className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs text-emerald-400"><Check className="h-3 w-3" />Aprovar</button>}
                    {v.status === "pending" && <button onClick={() => setStatus(v, "rejected")} className="flex items-center gap-1 rounded-full bg-destructive/20 px-3 py-1 text-xs text-destructive"><X className="h-3 w-3" />Rejeitar</button>}
                    {v.status === "published" && <button onClick={() => setStatus(v, "suspended")} className="flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs text-amber-400"><Ban className="h-3 w-3" />Suspender</button>}
                    <button onClick={() => run(streamerDb.from("streamer_videos").update({ is_featured: !v.is_featured }).eq("id", v.id), v.is_featured ? "Removido do destaque" : "Em destaque")} className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs ${v.is_featured ? "bg-primary/20 text-primary" : "bg-white/10"}`}><Star className="h-3 w-3" />Destaque</button>
                    <button onClick={() => setEditing(v)} className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs"><Pencil className="h-3 w-3" />Editar/preço</button>
                    <button onClick={() => del(v)} className="flex items-center gap-1 rounded-full bg-destructive/20 px-3 py-1 text-xs text-destructive"><Trash2 className="h-3 w-3" />Excluir</button>
                  </div>
                </div>
              ))}
              {!list.length && <p className="py-10 text-center text-sm text-muted-foreground">Nenhum vídeo aqui.</p>}
            </div>
          </>
        )}

        {section === "users" && (
          <div className="space-y-4">
            <div>
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar usuário para autorizar..." />
              <div className="mt-2 space-y-1">
                {searchResults.map((p) => (
                  <div key={p.user_id} className="flex items-center gap-2 rounded-lg bg-card-soft p-2">
                    <img src={p.avatar_url || "/placeholder.svg"} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <span className="flex-1 truncate text-sm">{p.full_name}</span>
                    {perms.some((x) => x.user_id === p.user_id) ? <span className="text-xs text-emerald-400">Autorizado</span> : (
                      <button onClick={() => grant(p.user_id!)} className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground"><UserPlus className="h-3 w-3" />Autorizar</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold">Usuários autorizados ({perms.length})</p>
              {perms.map((p) => {
                const prof = pmap.get(p.user_id);
                const count = videos.filter((v) => v.creator_id === p.user_id).length;
                return (
                  <div key={p.user_id} className="mb-1 flex items-center gap-2 rounded-lg border border-white/10 bg-card-soft p-2">
                    <img src={prof?.avatar_url || "/placeholder.svg"} alt="" className="h-9 w-9 rounded-full object-cover" />
                    <button onClick={() => navigate(`/streamer/criador/${p.user_id}`)} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-sm font-semibold">{prof?.full_name ?? p.user_id}</p>
                      <p className="text-[11px] text-muted-foreground">{count} vídeos · desde {new Date(p.granted_at).toLocaleDateString("pt-BR")}</p>
                    </button>
                    <button onClick={() => revoke(p.user_id)} className="rounded-full bg-destructive/20 px-3 py-1 text-xs text-destructive">Retirar</button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === "sales" && (
          <div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-white/10 bg-card-soft p-3"><p className="text-xl font-black text-primary">{paid.length}</p><p className="text-xs text-muted-foreground">Vendas confirmadas</p></div>
              <div className="rounded-xl border border-white/10 bg-card-soft p-3"><p className="text-xl font-black text-primary">{formatPrice(paid.reduce((s, p) => s + p.amount_cents, 0))}</p><p className="text-xs text-muted-foreground">Receita</p></div>
            </div>
            <div className="mt-3 space-y-1">
              {purchases.map((p) => {
                const v = vmap.get(p.video_id);
                return (
                  <div key={p.id} className="flex items-center gap-2 rounded-lg border border-white/10 bg-card-soft p-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold uppercase">{v?.title ?? "Vídeo removido"}</p>
                      <p className="text-muted-foreground">Comprador: {pmap.get(p.user_id)?.full_name ?? "—"} · Criador: {v ? pmap.get(v.creator_id)?.full_name ?? "—" : "—"}</p>
                      <p className="text-muted-foreground">{formatPrice(p.amount_cents)} · {new Date(p.purchased_at).toLocaleDateString("pt-BR")}</p>
                    </div>
                    {p.payment_status === "paid" ? <span className="text-emerald-400">Pago</span> : (
                      <button onClick={() => confirmSale(p.id)} className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-400">Confirmar pagamento</button>
                    )}
                  </div>
                );
              })}
              {!purchases.length && <p className="py-10 text-center text-sm text-muted-foreground">Nenhuma venda ainda.</p>}
            </div>
          </div>
        )}
      </div>
      {editing && <StreamerVideoForm key={editing.id} video={editing} open={!!editing} onOpenChange={(o) => !o && setEditing(null)} isAdmin />}
    </div>
  );
}
