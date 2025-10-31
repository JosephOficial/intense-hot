
import { Header } from "@/components/Header";
import { ReferralGrid } from "@/components/referrals/ReferralGrid";
import { BottomNav } from "@/components/BottomNav";
import { useState } from "react";
import { ReferralCodeForm } from "@/components/referrals/ReferralCodeForm";

export default function Referrals() {
  const [showJoinButton, setShowJoinButton] = useState(true);
  
  const handleJoinRanking = () => {
    console.log('📄 Referrals page: User joined ranking, hiding button');
    setShowJoinButton(false);
  };
  
  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Ranking de Indicações" />
      <main className="pt-16">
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
