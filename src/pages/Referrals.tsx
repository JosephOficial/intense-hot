
import { Header } from "@/components/Header";
import { ReferralGrid } from "@/components/referrals/ReferralGrid";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Referrals() {
  const [showJoinButton, setShowJoinButton] = useState(true);
  
  const handleJoinRanking = () => {
    setShowJoinButton(false);
  };
  
  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Ranking de Indicações" />
      <main className="pt-16">
        {showJoinButton && (
          <div className="flex justify-center my-4">
            <Button 
              onClick={handleJoinRanking}
              className="bg-dark border border-white text-white font-bold py-2 px-6 rounded-lg uppercase
                        transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,255,255,0.7)] 
                        hover:border-opacity-100 hover:scale-105 focus:shadow-[0_0_20px_rgba(255,255,255,0.9)]"
            >
              Participar do Ranking
            </Button>
          </div>
        )}
        <ReferralGrid onJoinRanking={handleJoinRanking} showJoinButton={showJoinButton} />
      </main>
      <BottomNav />
    </div>
  );
}
