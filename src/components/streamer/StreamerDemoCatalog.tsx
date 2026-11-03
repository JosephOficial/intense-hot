import { useState } from "react";
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import rooftop from "@/assets/streamer-demo-rooftop.jpg";
import party from "@/assets/streamer-demo-party.jpg";
import travel from "@/assets/streamer-demo-travel.jpg";
import backstage from "@/assets/streamer-demo-backstage.jpg";

export const covers = [
  { title: "Depois da meia-noite", creator: "Lara & Rafael", category: "Casais", image: rooftop },
  { title: "Uma noite intensa", creator: "Dani & Leo", category: "Festas", image: party },
  { title: "Só nós dois", creator: "Marina & Gui", category: "Viagens", image: travel },
  { title: "Além dos bastidores", creator: "Bia & André", category: "Bastidores", image: backstage },
  { title: "Encontro na cidade", creator: "Lara & Rafael", category: "Encontros", image: rooftop },
  { title: "No ritmo da noite", creator: "Dani & Leo", category: "Festas", image: party },
  { title: "Destino paraíso", creator: "Marina & Gui", category: "Viagens", image: travel },
  { title: "Nosso lado B", creator: "Bia & André", category: "Bastidores", image: backstage },
];
export type Cover = (typeof covers)[number];

export function DemoVideoCard({ cover, saved, onSave, onSelect, ranked }: { cover: Cover; saved: boolean; onSave: () => void; onSelect: () => void; ranked?: boolean }) {
  return <div className={`shrink-0 snap-start ${ranked ? "w-[116px] sm:w-[140px]" : "w-[230px] sm:w-[270px]"}`}>
    <div className={`relative overflow-hidden rounded-lg border border-border ${ranked ? "aspect-[3/4]" : "aspect-video"}`}>
      <Button variant="ghost" onClick={onSelect} aria-label={`Abrir ${cover.title}`} className="h-full w-full p-0"><img src={cover.image} alt={cover.title} loading="lazy" className="h-full w-full object-cover" /></Button>
      <Button size="icon" variant="secondary" title={saved ? "Remover da Minha lista" : "Salvar na Minha lista"} aria-label={`${saved ? "Remover" : "Salvar"} ${cover.title}`} onClick={onSave} className="absolute right-1 top-1 h-7 w-7">{saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}</Button>
    </div>
    <div className="mt-1 flex items-center gap-1.5 py-1"><img src={cover.image} alt="" className="h-6 w-6 rounded-full border border-primary object-cover" /><span className="truncate text-[11px] font-semibold">{cover.creator}</span></div>
    <p className="line-clamp-2 text-xs font-bold">{cover.title}</p><p className="text-[10px] text-muted-foreground">Demonstração</p>
  </div>;
}

export function StreamerDemoCatalog({ heroOnly = false, savedTitles, onToggleSaved }: { heroOnly?: boolean; savedTitles?: string[]; onToggleSaved?: (title: string) => void }) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Cover | null>(null);
  const [localSaved, setSaved] = useState<Set<string>>(new Set());
  const saved = savedTitles ? new Set(savedTitles) : localSaved;
  const featured = covers[active];
  if (!featured) return null;
  const toggleSaved = (title: string) => {
    if (onToggleSaved) { onToggleSaved(title); return; }
    setSaved((previous) => {
    const next = new Set(previous);
    if (next.has(title)) next.delete(title);
    else next.add(title);
    return next;
    });
  };
  const renderRow = (title: string, items: Cover[], ranked = false) => items.length > 0 && (
    <section className="mt-6">
      <h2 className="mb-3 px-4 text-base font-bold text-foreground">{title}</h2>
      <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {items.map((cover, index) => (
          <Button key={cover.title} variant="ghost" onClick={() => setSelected(cover)}
            className="group relative h-auto w-[44vw] max-w-[220px] shrink-0 snap-start overflow-hidden rounded-lg border border-border bg-card-soft p-0 text-left sm:w-[200px]">
            <img src={cover.image} alt={cover.title} loading="lazy" width={768} height={1024} className="aspect-[3/4] w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
            <div className="absolute inset-x-0 top-0 bg-background/75 px-2 py-1.5 text-[11px] text-foreground backdrop-blur-sm">{cover.creator}</div>
            <div className="absolute inset-x-0 bottom-0 bg-background/90 p-2 text-foreground">
              {ranked && <p className="mb-1 text-xs font-bold text-primary">{index + 1} EM ALTA</p>}
              <p className="line-clamp-2 whitespace-normal text-sm font-extrabold uppercase">{cover.title}</p>
              <p className="mt-1 text-[10px] font-normal text-muted-foreground">{cover.category} · Demonstração</p>
            </div>
          </Button>
        ))}
      </div>
    </section>
  );
  return (
    <>
      <section className="relative overflow-hidden">
        <img src={featured.image} alt={featured.title} width={1536} height={1024} className="aspect-[4/5] max-h-[620px] w-full object-cover sm:aspect-[16/7]" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
        <span className="absolute left-4 top-3 rounded border border-border bg-background/80 px-2 py-1 text-[10px] font-semibold text-foreground">DEMONSTRAÇÃO</span>
        <div className="absolute inset-x-0 bottom-0 px-4 pb-5 sm:px-8">
          <p className="mb-2 text-xs font-bold text-primary">{active + 1} EM ALTA · {featured.category.toUpperCase()}</p>
          <h2 className="max-w-lg text-3xl font-black uppercase leading-tight text-foreground sm:text-5xl">{featured.title}</h2>
          <p className="mt-2 text-sm text-foreground">{featured.creator}</p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => setSelected(featured)}><Play className="mr-2 h-4 w-4 fill-current" />ASSISTIR</Button>
            <Button variant="secondary" onClick={() => toggleSaved(featured.title)}>{saved.has(featured.title) ? <BookmarkCheck className="mr-2 h-4 w-4" /> : <Bookmark className="mr-2 h-4 w-4" />}{saved.has(featured.title) ? "SALVO" : "SALVAR"}</Button>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Button size="icon" variant="secondary" aria-label="Destaque anterior" onClick={() => setActive((active + 3) % 4)}><ChevronLeft className="h-4 w-4" /></Button>
            {covers.slice(0, 4).map((cover, index) => <Button key={cover.title} size="icon" variant={active === index ? "default" : "secondary"} aria-label={`Destaque ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)} className="h-7 w-7">{index + 1}</Button>)}
            <Button size="icon" variant="secondary" aria-label="Próximo destaque" onClick={() => setActive((active + 1) % 4)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </section>
      {!heroOnly && <>{renderRow("Em alta na Streamer", covers, true)}
      {renderRow("Novos na Streamer", [...covers].reverse())}
      {renderRow("Casais & Encontros", covers.filter((cover) => ["Casais", "Encontros"].includes(cover.category)))}
      {renderRow("Festas & Bastidores", covers.filter((cover) => ["Festas", "Bastidores"].includes(cover.category)))}
      {renderRow("Viagens a dois", covers.filter((cover) => cover.category === "Viagens"))}
      {renderRow("Salvos", covers.filter((cover) => saved.has(cover.title)))}</>}
      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-lg">
          <DialogTitle>{selected?.title}</DialogTitle>
          {selected && <img src={selected.image} alt={selected.title} width={768} height={1024} className="max-h-[45vh] w-full rounded-lg object-cover" />}
          <DialogDescription>Esta é uma capa de exemplo, com criadores fictícios. Não há vídeo para reproduzir.</DialogDescription>
          <Button variant="secondary" onClick={() => setSelected(null)}>Fechar</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}