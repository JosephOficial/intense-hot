
import { Header } from "@/components/Header";
import { ReferralGrid } from "@/components/referrals/ReferralGrid";

export default function Referrals() {
  return (
    <div className="min-h-screen bg-background">
      <Header title="Ranking de Indicações" />
      <main className="pt-16">
        <ReferralGrid />
      </main>
    </div>
  );
}

