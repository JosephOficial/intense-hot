import { useState } from "react";
import { Check, Loader2, QrCode } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PEPPER_PACKAGES, useBuyPackage, useWallet } from "@/hooks/usePromoter";
import { PepperIcon } from "./PepperIcon";

export type PepperPackage = (typeof PEPPER_PACKAGES)[number];

export const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const unit = (p: PepperPackage) => p.cents / p.peppers;
const basePrice = Math.max(...PEPPER_PACKAGES.map(unit));
const bestPrice = Math.min(...PEPPER_PACKAGES.map(unit));
const savings = (p: PepperPackage) => Math.round((1 - unit(p) / basePrice) * 100);

// Posição de cada pimenta do montinho: x, y (px a partir do centro) e giro.
const PILE = [[0, 0, 0], [-20, 5, -28], [20, 5, 24], [-9, -11, 14], [12, -12, -16], [0, 11, 40]];

function PepperPile({ count }: { count: number }) {
  return (
    <div className="relative mx-auto h-16 w-24" aria-hidden>
      {PILE.slice(0, count).map(([x, y, r], i) => (
        <PepperIcon key={i} className="absolute left-1/2 top-1/2 h-11 w-11 drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
          style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${r}deg)` }} />
      ))}
    </div>
  );
}

export function PepperPackageGrid({ selected, onSelect }: { selected?: string; onSelect: (p: PepperPackage) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {PEPPER_PACKAGES.map((p, i) => {
        const active = selected === p.id;
        const best = unit(p) === bestPrice;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(p)}
            aria-pressed={active}
            aria-label={`${p.peppers} pimentas por ${brl(p.cents)}`}
            className={cn(
              "relative rounded-3xl px-3 pb-4 pt-5 text-center text-white transition duration-200 active:scale-[0.97]",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc93c]",
              active ? "bg-gradient-to-b from-[#c10f35] to-[#6d0522] ring-2 ring-[#ffc93c]" : "bg-[#2b0a17] ring-1 ring-white/10 hover:bg-[#360d1d]",
            )}
          >
            {savings(p) > 0 && (
              <span className={cn("absolute left-3 top-3 rounded-full px-2 py-0.5 text-xs font-bold", best ? "bg-[#ffc93c] text-[#3a0714]" : "bg-black/35 text-[#ffd76b]")}>
                {best ? `Melhor preço · -${savings(p)}%` : `-${savings(p)}%`}
              </span>
            )}
            {active && (
              <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-[#ffc93c] text-[#3a0714]"><Check className="h-3.5 w-3.5" strokeWidth={3.5} /></span>
            )}
            <div className="mt-3"><PepperPile count={i + 1} /></div>
            <div className="mt-2 text-3xl font-extrabold leading-none tabular-nums">{p.peppers}</div>
            <div className="mt-1 text-xs text-white/65">pimentas</div>
            <div className="mt-2 text-base font-bold text-[#ffd76b]">{brl(p.cents)}</div>
          </button>
        );
      })}
    </div>
  );
}

/** Pagamento simulado e confirmação. */
export function PepperCheckout({ pkg, onBack, onDone, doneLabel = "Concluir" }: {
  pkg: PepperPackage; onBack: () => void; onDone: () => void; doneLabel?: string;
}) {
  const { data: wallet } = useWallet();
  const buy = useBuyPackage();
  const [paid, setPaid] = useState(false);

  const pay = async () => {
    try {
      await buy.mutateAsync(pkg.id);
      setPaid(true);
    } catch (e: any) {
      toast.error(e?.message ?? "Erro na compra");
    }
  };

  const primary = "h-12 w-full rounded-full bg-[#ffc93c] text-base font-bold text-[#3a0714] transition active:scale-[0.98] disabled:opacity-60";

  if (paid) {
    return (
      <div className="space-y-4 text-center text-white" role="status">
        <PepperIcon className="mx-auto h-24 w-24 motion-safe:animate-bubble-bounce" />
        <div>
          <p className="text-3xl font-extrabold">+{pkg.peppers} pimentas</p>
          <p className="mt-1 text-sm text-white/70">Seu saldo agora é {wallet?.balance ?? 0}.</p>
        </div>
        <button type="button" className={primary} onClick={onDone}>{doneLabel}</button>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-white">
      <div className="flex items-center gap-3 rounded-2xl bg-black/30 p-3">
        <PepperIcon className="h-11 w-11 shrink-0" />
        <div className="flex-1 font-bold">{pkg.peppers} pimentas</div>
        <div className="text-lg font-extrabold text-[#ffd76b]">{brl(pkg.cents)}</div>
      </div>
      <div className="mx-auto grid h-36 w-36 place-items-center rounded-2xl bg-white text-[#3a0714]">
        <div className="text-center text-xs font-semibold"><QrCode className="mx-auto mb-1 h-16 w-16" strokeWidth={1.25} />Pix de simulação</div>
      </div>
      <p className="text-center text-sm text-white/70">Compra simulada: nenhuma cobrança real é feita.</p>
      <button type="button" className={primary} onClick={pay} disabled={buy.isPending}>
        {buy.isPending ? <Loader2 className="mx-auto h-5 w-5 animate-spin" aria-label="Processando" /> : "Já paguei"}
      </button>
      <button type="button" className="h-10 w-full text-sm font-semibold text-white/75" onClick={onBack} disabled={buy.isPending}>Escolher outro pacote</button>
    </div>
  );
}
