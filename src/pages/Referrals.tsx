
import { Header } from "@/components/Header";
import { ReferralGrid } from "@/components/referrals/ReferralGrid";
import { BottomNav } from "@/components/BottomNav";

export default function Referrals() {
  return (
    <div className="min-h-screen bg-background pb-16">
      <Header title="Ranking de Indicações" />
      <main className="pt-16">
        <ReferralGrid />
      </main>
      <BottomNav />
    </div>
  );
}
