import { useState } from "react";
import { Lock, Crown, Loader2, CalendarDays } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formatPrice, streamerDb, type StreamerVideo } from "@/hooks/useStreamer";

export function StreamerPaywall({ video, open, onOpenChange, purchaseStatus, onUnlocked }: {
  video: StreamerVideo; open: boolean; onOpenChange: (o: boolean) => void; purchaseStatus?: string; onUnlocked: () => void;
}) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<"buy" | "trial" | null>(null);
  const [showTrial, setShowTrial] = useState(false);
  const start = new Date();
  const end = new Date(Date.now() + 30 * 86400000);
  const fmt = (d: Date) => d.toLocaleDateString("pt-BR");

  const buy = async () => {
    setBusy("buy");
    const { data, error } = await streamerDb.rpc("streamer_request_purchase", { _video_id: video.id });
    setBusy(null);
    if (error) return toast({ title: "Erro", description: error.message, variant: "destructive" });
    qc.invalidateQueries({ queryKey: ["streamer"] });
    if (data === "paid") return onUnlocked();
    toast({ title: "Pedido de compra registrado", description: "Seu acesso será liberado assim que o pagamento for confirmado." });
  };

  const trial = async () => {
    setBusy("trial");
    const { error } = await streamerDb.rpc("start_streamer_trial");
    setBusy(null);
    if (error) return toast({ title: "Não foi possível", description: error.message.includes("já utilizado") ? "Você já usou o teste de 1 mês." : error.message, variant: "destructive" });
    toast({ title: "Teste ativado!", description: `Acesso liberado até ${fmt(end)}.` });
    qc.invalidateQueries({ queryKey: ["streamer"] });
    onUnlocked();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm overflow-hidden border-primary/30 bg-card-soft p-0">
        <div className="relative h-36">
          {video.thumbnail_url && <img src={video.thumbnail_url} alt="" className="h-full w-full object-cover blur-sm" />}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
            <Lock className="h-8 w-8 text-primary" />
            <DialogTitle className="mt-2 text-center text-lg font-black tracking-wide text-white">ESTE CONTEÚDO É EXCLUSIVO</DialogTitle>
          </div>
        </div>
        <div className="space-y-4 p-5">
          {video.access_type === "paid" && (
            <div className="rounded-xl border border-white/10 p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Comprar para assistir</p>
              <p className="my-1 text-3xl font-black text-primary">{formatPrice(video.price_cents)}</p>
              {purchaseStatus === "pending" ? (
                <p className="text-sm text-amber-400">Pagamento aguardando confirmação</p>
              ) : (
                <button onClick={buy} disabled={!!busy} className="mt-2 w-full rounded-full bg-primary py-2.5 text-sm font-bold text-primary-foreground">
                  {busy === "buy" ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "PAGAR E ASSISTIR"}
                </button>
              )}
            </div>
          )}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <p className="flex items-center gap-2 font-bold text-amber-400"><Crown className="h-4 w-4" />TESTAR POR 1 MÊS</p>
            {showTrial ? (
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />Início: {fmt(start)} · Término: {fmt(end)}</p>
                <p>Inclui todos os vídeos VIP e pagos da Streamer, além das funções premium do app, por 30 dias.</p>
                <p>Ao final, o acesso termina automaticamente. Para continuar, assine um plano VIP. O teste só pode ser usado uma vez.</p>
                <button onClick={trial} disabled={!!busy} className="mt-2 w-full rounded-full bg-amber-500 py-2.5 text-sm font-bold text-black">
                  {busy === "trial" ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "ATIVAR TESTE GRÁTIS"}
                </button>
              </div>
            ) : (
              <button onClick={() => setShowTrial(true)} className="mt-2 text-xs font-semibold text-amber-400 underline">Ver condições</button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
