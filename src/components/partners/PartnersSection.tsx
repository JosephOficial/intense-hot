import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const { data: adminInfo } = useAdminCheck(user?.id);
  const isAdmin = !!adminInfo?.isAdmin;
  const { data: partners = [], isLoading } = usePartners();
  const [adminOpen, setAdminOpen] = useState(false);

  return (
    <section aria-label="Parceiros" className="px-4 mt-8">
      {isAdmin && (
        <div className="flex justify-end mb-2">
          <Button size="sm" variant="outline" onClick={() => setAdminOpen(true)} className="gap-2">
            <Settings2 className="h-4 w-4" /> Gerenciar
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="aspect-[23/7] w-full rounded-xl bg-white/5 animate-pulse" />
      ) : partners.length === 0 ? (
        isAdmin ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-white/60">
            Nenhum parceiro cadastrado ainda.
          </div>
        ) : null
      ) : (
        <Carousel
          opts={{ align: "start", loop: partners.length > 1 }}
          plugins={[Autoplay({ delay: 3500, stopOnInteraction: true }) as any]}
          className="w-full"
        >
          <CarouselContent>
            {partners.map((p) => (
              <CarouselItem key={p.id} className="basis-full">
                <button
                  type="button"
                  onClick={() => navigate("/parceiros")}
                  className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-primary rounded-xl"
                  aria-label={`Ver todos os parceiros - ${p.nome}`}
                >
                  <PartnerCard partner={p} />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}

      {isAdmin && (
        <PartnersAdminDialog open={adminOpen} onOpenChange={setAdminOpen} />
      )}
    </section>
  );
}
