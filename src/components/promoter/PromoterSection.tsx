import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { Lock, Play, Plus, Share2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { getFullMediaUrl, promoterLink, useBuyMedia, useDeleteMedia, useIsPromoter, usePromoterMedia, useWallet, type PromoterMedia } from "@/hooks/usePromoter";
import { PepperStoreDialog } from "./PepperStoreDialog";
import { PromoterUploadDialog } from "./PromoterUploadDialog";

type Item = PromoterMedia & { owned: boolean };

export function PromoterSection({ promoterId }: { promoterId: string }) {
  const user = useUser();
  const isOwn = user?.id === promoterId;
  const { data: isPromoter } = useIsPromoter(promoterId);
  const { data: media = [] } = usePromoterMedia(isPromoter ? promoterId : undefined);
  const { data: wallet } = useWallet();
  const buy = useBuyMedia();
  const del = useDeleteMedia();
  const [store, setStore] = useState(false);
  const [upload, setUpload] = useState(false);
  const [confirm, setConfirm] = useState<Item | null>(null);
  const [viewer, setViewer] = useState<{ url: string; type: string } | null>(null);

  if (!isPromoter) return null;

  const open = async (m: Item) => {
    if (!m.owned) return setConfirm(m);
    try { setViewer({ url: await getFullMediaUrl(m.file_path), type: m.media_type }); }
    catch (e: any) { toast.error(e.message); }
  };

  const doBuy = async () => {
    if (!confirm) return;
    if ((wallet?.balance ?? 0) < confirm.price_peppers) { setConfirm(null); setStore(true); toast.info("Compre pimentas para desbloquear"); return; }
    try {
      await buy.mutateAsync(confirm.id);
      toast.success("Desbloqueado!");
      const m = confirm; setConfirm(null);
      setViewer({ url: await getFullMediaUrl(m.file_path), type: m.media_type });
    } catch (e: any) { toast.error(e.message); }
  };

  const share = async () => {
    const url = promoterLink(promoterId);
    try { if (navigator.share) await navigator.share({ url, title: "Meu perfil" }); else { await navigator.clipboard.writeText(url); toast.success("Link copiado!"); } } catch { /* cancelled */ }
  };

  return (
    <div className="container max-w-3xl px-4 py-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-foreground">🔥 Conteúdo do Promoter</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setStore(true)}>{wallet?.balance ?? 0} 🌶️</Button>
          {isOwn && <Button size="sm" variant="outline" onClick={share}><Share2 className="h-4 w-4" /></Button>}
          {isOwn && <Button size="sm" onClick={() => setUpload(true)}><Plus className="h-4 w-4 mr-1" />Vender</Button>}
        </div>
      </div>
      {isOwn && <p className="text-xs text-muted-foreground">Você já ganhou {wallet?.earned ?? 0} 🌶️ com vendas. Divulgue seu link: quem se cadastrar por ele cai direto no seu perfil.</p>}

      {media.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">Nenhum conteúdo à venda ainda.</p>
      ) : (
        <div className="grid grid-cols-4 gap-1.5">
          {(media as Item[]).map((m) => (
            <button key={m.id} onClick={() => open(m)} className="relative aspect-[3/4] overflow-hidden rounded-md bg-muted group">
              {m.media_type === "video" ? (
                <video src={m.previewUrl} muted autoPlay loop playsInline className="h-full w-full object-cover" />
              ) : (
                <img src={m.previewUrl} alt={m.title ?? ""} className="h-full w-full object-cover" loading="lazy" />
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-background/90 to-transparent px-1 py-1 text-[10px] font-semibold text-foreground">
                {m.media_type === "video" ? <Play className="h-3 w-3" /> : <span />}
                {m.owned ? <span>✓</span> : <span className="flex items-center gap-0.5"><Lock className="h-3 w-3" />{m.price_peppers}🌶️</span>}
              </div>
              {isOwn && (
                <span role="button" onClick={(e) => { e.stopPropagation(); if (confirmDelete()) del.mutate(m); }}
                  className="absolute right-1 top-1 rounded-full bg-background/80 p-1 opacity-80"><Trash2 className="h-3 w-3" /></span>
              )}
            </button>
          ))}
        </div>
      )}

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Desbloquear por {confirm?.price_peppers} 🌶️?</AlertDialogTitle>
            <AlertDialogDescription>Seu saldo: {wallet?.balance ?? 0} 🌶️. Depois de comprar, fica liberado para sempre.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={doBuy}>Comprar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!viewer} onOpenChange={(o) => !o && setViewer(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden bg-background">
          <button onClick={() => setViewer(null)} className="absolute right-2 top-2 z-10 rounded-full bg-background/80 p-1"><X className="h-4 w-4" /></button>
          {viewer?.type === "video"
            ? <video src={viewer.url} controls autoPlay playsInline className="max-h-[85vh] w-full" />
            : viewer && <img src={viewer.url} alt="" className="max-h-[85vh] w-full object-contain" />}
        </DialogContent>
      </Dialog>

      <PepperStoreDialog open={store} onOpenChange={setStore} />
      {isOwn && <PromoterUploadDialog open={upload} onOpenChange={setUpload} />}
    </div>
  );
}

function confirmDelete() {
  return window.confirm("Excluir este conteúdo?");
}
