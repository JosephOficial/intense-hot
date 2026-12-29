import { useState } from "react";
import { SquarePen, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PepperStoreDialog } from "@/components/promoter/PepperStoreDialog";
import { HIGHLIGHT_MAX, HIGHLIGHT_MIN, useWallet } from "@/hooks/usePromoter";

const PRESETS = [100, 200, 300, 400];

interface HighlightBarProps {
  /** Pimentas escolhidas para a próxima mensagem; null = mensagem comum. */
  value: number | null;
  onChange: (value: number | null) => void;
}

/** Faixa acima do campo de mensagem das salas: escolhe quantas pimentas usar para destacar a próxima mensagem. */
export function HighlightBar({ value, onChange }: HighlightBarProps) {
  const { data: wallet } = useWallet();
  const balance = wallet?.balance ?? 0;
  const [storeOpen, setStoreOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [custom, setCustom] = useState("");

  const pick = (amount: number) => {
    if (amount === value) return onChange(null);
    if (balance < amount) {
      toast.info(`Você tem ${balance} 🌶️. Compre mais para destacar por ${amount}.`);
      setStoreOpen(true);
      return;
    }
    onChange(amount);
  };

  const amount = Number(custom);
  const customValid = Number.isInteger(amount) && amount >= HIGHLIGHT_MIN && amount <= HIGHLIGHT_MAX;
  const isCustom = value !== null && !PRESETS.includes(value);
  const chip = "flex h-10 items-center justify-center gap-1 whitespace-nowrap rounded-lg border text-sm font-semibold transition-colors";

  return (
    <div className="mb-3">
      <div className="flex gap-1.5 sm:gap-2" role="group" aria-label="Destacar mensagem com pimentas">
        <button
          type="button"
          onClick={() => { setCustom(isCustom ? String(value) : ""); setCustomOpen(true); }}
          aria-pressed={isCustom}
          className={cn(chip, "shrink-0 px-2 text-xs sm:px-3 sm:text-sm", isCustom ? "border-primary bg-primary text-white" : "border-white/10 text-primary")}
        >
          {isCustom ? `🌶️ ${value}` : "Outro valor"} <SquarePen className="h-4 w-4" />
        </button>
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => pick(p)}
            aria-pressed={value === p}
            aria-label={`Destacar por ${p} pimentas`}
            className={cn(chip, "min-w-0 flex-1 px-1 border-primary/60 text-white", value === p && "border-primary bg-primary")}
          >
            <span aria-hidden>🌶️</span> {p}
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-400">
        {value !== null ? (
          <button type="button" onClick={() => onChange(null)} className="flex items-center gap-1 text-left text-primary">
            Sua próxima mensagem sai destacada <X className="h-3.5 w-3.5 shrink-0" aria-label="Cancelar destaque" />
          </button>
        ) : (
          <span>Destaque sua mensagem</span>
        )}
        <button type="button" onClick={() => setStoreOpen(true)} className="shrink-0 text-gray-300">
          {balance} 🌶️ · <span className="text-primary underline">Comprar</span>
        </button>
      </div>

      <Dialog open={customOpen} onOpenChange={setCustomOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Outro valor</DialogTitle>
            <DialogDescription>Escolha de {HIGHLIGHT_MIN} a {HIGHLIGHT_MAX.toLocaleString("pt-BR")} pimentas para destacar sua mensagem. Seu saldo: {balance} 🌶️</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!customValid) return;
              setCustomOpen(false);
              if (amount !== value) pick(amount);
            }}
          >
            <Input type="number" inputMode="numeric" min={HIGHLIGHT_MIN} max={HIGHLIGHT_MAX} step={1} autoFocus value={custom}
              onChange={(e) => setCustom(e.target.value)} placeholder="Ex.: 150" aria-label="Quantidade de pimentas" />
            <Button type="submit" className="w-full" disabled={!customValid}>Usar este valor</Button>
          </form>
        </DialogContent>
      </Dialog>

      <PepperStoreDialog open={storeOpen} onOpenChange={setStoreOpen} />
    </div>
  );
}
