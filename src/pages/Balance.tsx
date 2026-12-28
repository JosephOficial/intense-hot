import { Header } from "@/components/Header";
import { useReferralBalance } from "@/hooks/useReferralBalance";
import { BottomNav } from "@/components/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

export default function Balance() {
  const { balance, loading } = useReferralBalance();
  const available = ((balance?.available_balance_cents ?? 0) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  const total = ((balance?.total_earned_cents ?? 0) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });

  return (
    <div className="min-h-screen bg-dark pb-16 pt-20">
      <Header title="Minha Carteira" />
      <main className="container max-w-md px-4 space-y-4">
        <Card className="bg-dark-lighter border border-gray-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Saldo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-dark rounded-lg border border-gray-800">
              <span className="text-gray-400">Saldo disponível</span>
              <span className="text-primary font-bold text-xl">
                {loading ? "..." : `R$ ${available}`}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-dark rounded-lg border border-gray-800">
              <span className="text-gray-400">Total ganho</span>
              <span className="text-white font-semibold text-lg">
                {loading ? "..." : `R$ ${total}`}
              </span>
            </div>
            <Button 
              variant="outline" 
              className="w-full text-primary border-primary hover:bg-primary/10"
            >
              Solicitar saque
            </Button>
          </CardContent>
        </Card>
      </main>
      <BottomNav />
    </div>
  );
}
