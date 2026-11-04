import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { PEPPER_PACKAGES, useBuyPackage, useWallet } from "@/hooks/usePromoter";

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function PepperStoreDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data: wallet } = useWallet();
  const buy = useBuyPackage();
  const [selected, setSelected] = useState<string | null>(null);
  const pkg = PEPPER_PACKAGES.find((p) => p.id === selected);

  const confirm = async () => {
    if (!pkg) return;
    try {
      await buy.mutateAsync(pkg.id);
      toast.success(`+${pkg.peppers} 🌶️ adicionadas!`);
      setSelected(null);
    } catch (e: any) {
      toast.error(e.message ?? "Erro na compra");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setSelected(null); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Loja de Pimentas 🌶️</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">Seu saldo: <b className="text-foreground">{wallet?.balance ?? 0} 🌶️</b></p>
        {!pkg ? (
          <div className="grid grid-cols-2 gap-3">
            {PEPPER_PACKAGES.map((p) => (
              <button key={p.id} onClick={() => setSelected(p.id)}
                className="rounded-xl border border-border bg-card p-4 text-center hover:border-primary transition">
                <div className="text-2xl font-bold">{p.peppers} 🌶️</div>
                <div className="text-sm text-primary font-semibold">{brl(p.cents)}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3 text-center">
            <div className="text-lg font-semibold">{pkg.peppers} 🌶️ por {brl(pkg.cents)}</div>
            <div className="mx-auto grid h-40 w-40 place-items-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
              QR Code PIX<br />(simulação)
            </div>
            <p className="text-xs text-muted-foreground">Pagamento simulado: nenhuma cobrança real é feita.</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setSelected(null)}>Voltar</Button>
              <Button className="flex-1" onClick={confirm} disabled={buy.isPending}>{buy.isPending ? "..." : "Já paguei"}</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
