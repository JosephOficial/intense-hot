import { useEffect, useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { Settings2 } from "lucide-react";
import { usePartners } from "@/hooks/partners/usePartners";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { PartnerCard } from "./PartnerCard";
import { PartnersAdminDialog } from "./PartnersAdminDialog";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

export function PartnersSection() {
  const user = useUser();
  const { data: adminInfo } = useAdminCheck(user?.id);
  const isAdmin = !!adminInfo?.isAdmin;
  const { data: partners = [], isLoading } = usePartners();
  const [adminOpen, setAdminOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 768px)");
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return (
    <section aria-labelledby="parceiros-title" className="px-4 mt-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 id="parceiros-title" className="text-2xl font-bold text-white tracking-tight">
            Nossos Parceiros
          </h2>
          <p className="text-xs text-white/60">Influenciadores e criadores parceiros</p>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAdminOpen(true)}
            className="gap-2"
          >
            <Settings2 className="h-4 w-4" /> Gerenciar
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : partners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-white/60">
          Nenhum parceiro cadastrado ainda.
        </div>
      ) : isMobile ? (
        <Carousel
          opts={{ align: "start", loop: partners.length > 1 }}
          plugins={[Autoplay({ delay: 3500, stopOnInteraction: true }) as any]}
          className="w-full"
        >
          <CarouselContent>
            {partners.map((p) => (
              <CarouselItem key={p.id} className="basis-4/5 sm:basis-1/2">
                <PartnerCard partner={p} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {partners.map((p) => (
            <PartnerCard key={p.id} partner={p} />
          ))}
        </div>
      )}

      {isAdmin && (
        <PartnersAdminDialog open={adminOpen} onOpenChange={setAdminOpen} />
      )}
    </section>
  );
}
