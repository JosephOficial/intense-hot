
import { Header } from "@/components/Header";
import { ReferralGrid } from "@/components/referrals/ReferralGrid";
import { BottomNav } from "@/components/BottomNav";
import { useState } from "react";
import { ReferralCodeForm } from "@/components/referrals/ReferralCodeForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import promoBanner from "@/assets/indique-ganhe.png.asset.json";

export default function Referrals() {
  const [showJoinButton, setShowJoinButton] = useState(true);
  const [bannerOpen, setBannerOpen] = useState(false);
  
  const handleJoinRanking = () => {
    console.log('📄 Referrals page: User joined ranking, hiding button');
    setShowJoinButton(false);
  };
  
  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Ranking de Indicações" />
      <main className="pt-16">
        <div className="container mx-auto px-4 pt-4">
          <button
            type="button"
            onClick={() => setBannerOpen(true)}
            className="block w-full overflow-hidden rounded-2xl aspect-[23/7] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Ampliar imagem Indique e Ganhe"
          >
            <img
              src={promoBanner.url}
              alt="Indique e ganhe R$10 - promoção de indicações"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
            />
          </button>
        </div>

        <Dialog open={bannerOpen} onOpenChange={setBannerOpen}>
          <DialogContent className="max-w-sm p-2 bg-transparent border-none">
            <img
              src={promoBanner.url}
              alt="Indique e ganhe R$10 - promoção de indicações ampliada"
              className="w-full h-auto max-h-[85vh] object-contain rounded-xl"
            />

          </DialogContent>
        </Dialog>

        <div className="container mx-auto p-4">
          <ReferralCodeForm />
        </div>
        
        <ReferralGrid 
          onJoinRanking={handleJoinRanking} 
          showJoinButton={showJoinButton} 
        />
      </main>
      <BottomNav />
    </div>
  );
}
