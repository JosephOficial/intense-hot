import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useWallet } from "@/hooks/usePromoter";
import { PepperCheckout, PepperPackage, PepperPackageGrid } from "./PepperStore";

/** Loja em janela, para comprar sem sair da tela atual (sala, vídeos, promoter). A tela completa é /pimentas. */
export function PepperStoreDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data: wallet } = useWallet();
  const [pkg, setPkg] = useState<PepperPackage | null>(null);

  const change = (o: boolean) => {
    onOpenChange(o);
    if (!o) setPkg(null);
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent className="max-h-[90dvh] max-w-sm overflow-y-auto border-white/10 bg-[#1a0610] text-white">
        <DialogHeader>
          <DialogTitle>Loja de Pimentas</DialogTitle>
          <DialogDescription className="text-white/70">Seu saldo: {wallet?.balance ?? 0} 🌶️</DialogDescription>
        </DialogHeader>
        {pkg
          ? <PepperCheckout pkg={pkg} onBack={() => setPkg(null)} onDone={() => change(false)} />
          : <PepperPackageGrid onSelect={setPkg} />}
      </DialogContent>
    </Dialog>
  );
}
