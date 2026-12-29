import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, LockOpen, MessageSquareText, Play } from "lucide-react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { PEPPER_PACKAGES, useWallet } from "@/hooks/usePromoter";
import { PepperIcon } from "@/components/promoter/PepperIcon";
import { brl, PepperCheckout, PepperPackage, PepperPackageGrid } from "@/components/promoter/PepperStore";

const USES = [
  { icon: MessageSquareText, title: "Destaque sua mensagem nas salas", text: "A partir de 100 pimentas", to: "/rooms" },
  { icon: Play, title: "Assine criadores na Streamer", text: "Planos por semana, mês ou ano", to: "/streamer" },
  { icon: LockOpen, title: "Libere fotos e vídeos de promoters", text: "Comprou uma vez, é seu para sempre" },
];

export default function PepperShop() {
  const navigate = useNavigate();
  const { data: wallet } = useWallet();
  const [pkg, setPkg] = useState<PepperPackage>(PEPPER_PACKAGES.find((p) => p.id === "p120")!);
  const [paying, setPaying] = useState(false);

  return (
    <div className="min-h-screen bg-[#1a0610] pb-32 text-white">
      <header className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-[#ff3d4d] via-[#d80f39] to-[#7d0528]">
        <PepperIcon className="absolute -left-8 bottom-2 h-24 w-24 -rotate-45 opacity-50 blur-[3px]" />
        <PepperIcon className="absolute right-[42%] top-3 h-12 w-12 rotate-[70deg] opacity-40 blur-[2px]" />
        <div className="relative mx-auto max-w-2xl px-5 pb-8 pt-5">
          <button type="button" onClick={() => navigate(-1)} aria-label="Voltar" className="grid h-11 w-11 place-items-center rounded-full bg-black/25">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="mt-5 flex items-center justify-between gap-2">
            <div>
              <h1 className="text-[2rem] font-extrabold leading-[1.05]">Loja de<br />Pimentas</h1>
              <p className="mt-5 text-sm text-white/85">Seu saldo</p>
              <p className="flex items-center gap-2 text-5xl font-extrabold leading-tight tabular-nums">{(wallet?.balance ?? 0).toLocaleString("pt-BR")}</p>
            </div>
            <PepperIcon className="pepper-float -mr-3 h-48 w-48 shrink-0 drop-shadow-[0_18px_22px_rgba(60,0,15,0.55)] sm:h-56 sm:w-56" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        <h2 className="mb-3 mt-7 text-xl font-bold">Escolha seu pacote</h2>
        <PepperPackageGrid selected={pkg.id} onSelect={setPkg} />

        <h2 className="mb-1 mt-9 text-xl font-bold">Onde usar</h2>
        <ul className="divide-y divide-white/10">
          {USES.map(({ icon: Icon, title, text, to }) => {
            const row = (
              <>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#d80f39]"><Icon className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="block font-semibold leading-snug">{title}</span>
                  <span className="block text-sm text-white/65">{text}</span>
                </span>
                {to && <ChevronRight className="h-5 w-5 shrink-0 text-white/50" />}
              </>
            );
            return (
              <li key={title}>
                {to
                  ? <button type="button" onClick={() => navigate(to)} className="flex w-full items-center gap-3 py-4 text-left">{row}</button>
                  : <div className="flex items-center gap-3 py-4">{row}</div>}
              </li>
            );
          })}
        </ul>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-[#1a0610] from-60% to-transparent px-4 pb-5 pt-8">
        <button type="button" onClick={() => setPaying(true)}
          className="mx-auto flex h-14 w-full max-w-[40rem] items-center justify-between rounded-full bg-[#ffc93c] px-6 text-base font-bold text-[#3a0714] shadow-[0_10px_30px_-8px_rgba(255,201,60,0.55)] transition active:scale-[0.98]">
          <span>Comprar {pkg.peppers} pimentas</span>
          <span className="tabular-nums">{brl(pkg.cents)}</span>
        </button>
      </div>

      <Drawer open={paying} onOpenChange={setPaying}>
        <DrawerContent className="border-white/10 bg-[#2b0a17] text-white">
          <div className="mx-auto w-full max-w-md px-5 pb-8 pt-4">
            <DrawerTitle className="sr-only">Pagamento</DrawerTitle>
            <DrawerDescription className="sr-only">Compra simulada de {pkg.peppers} pimentas</DrawerDescription>
            <PepperCheckout pkg={pkg} onBack={() => setPaying(false)} onDone={() => setPaying(false)} />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
