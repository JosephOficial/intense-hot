import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Wallet, TrendingUp, ArrowDownToLine } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CreatorBalance {
  available_balance_cents: number;
  pending_balance_cents: number;
  total_earned_cents: number;
}

interface Withdrawal {
  id: string;
  amount_cents: number;
  status: string;
  created_at: string;
  bank_name: string;
}

const Balance = () => {
  const [balance, setBalance] = useState<CreatorBalance | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();
  const user = useUser();

  useEffect(() => {
    if (user) {
      fetchBalance();
      fetchWithdrawals();
    }
  }, [user]);

  const fetchBalance = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_balances')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setBalance(data);
    } catch (error) {
      console.error('Error fetching balance:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar o saldo.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchWithdrawals = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_withdrawals')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setWithdrawals(data || []);
    } catch (error) {
      console.error('Error fetching withdrawals:', error);
    }
  };

  const formatCurrency = (cents: number) => {
    return `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`;
  };

  const getStatusText = (status: string) => {
    const statusMap = {
      pending: 'Pendente',
      processing: 'Processando',
      completed: 'Concluído',
      failed: 'Falhou'
    };
    return statusMap[status as keyof typeof statusMap] || status;
  };

  const getStatusColor = (status: string) => {
    const colorMap = {
      pending: 'text-yellow-500',
      processing: 'text-blue-500', 
      completed: 'text-green-500',
      failed: 'text-red-500'
    };
    return colorMap[status as keyof typeof colorMap] || 'text-gray-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark pb-16">
        <Header title="Saldo" />
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Carregando saldo...</div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Meu Saldo" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4 space-y-6">
          {/* Balance Cards */}
          <div className="grid grid-cols-1 gap-4">
            <Card className="bg-gradient-to-r from-primary/20 to-primary/10 border-primary/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-white flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Saldo Disponível
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white mb-4">
                  {formatCurrency(balance?.available_balance_cents || 0)}
                </div>
                <Button 
                  onClick={() => navigate('/withdraw')}
                  className="w-full bg-primary hover:bg-primary/90 text-white"
                  disabled={!balance || balance.available_balance_cents < 10000} // Mínimo R$100
                >
                  <ArrowDownToLine className="mr-2 h-4 w-4" />
                  Solicitar Saque
                </Button>
                {balance && balance.available_balance_cents < 10000 && (
                  <p className="text-sm text-gray-400 mt-2 text-center">
                    Saldo mínimo para saque: R$ 100,00
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader className="pb-2">
                  <CardTitle className="text-gray-300 text-sm">Pendente</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-yellow-500">
                    {formatCurrency(balance?.pending_balance_cents || 0)}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-900 border-gray-800">
                <CardHeader className="pb-2">
                  <CardTitle className="text-gray-300 text-sm flex items-center gap-1">
                    <TrendingUp className="h-4 w-4" />
                    Total Ganho
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-green-500">
                    {formatCurrency(balance?.total_earned_cents || 0)}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Withdrawals History */}
          {withdrawals.length > 0 && (
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Histórico de Saques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {withdrawals.map((withdrawal) => (
                    <div key={withdrawal.id} className="flex justify-between items-center p-3 bg-gray-800 rounded">
                      <div>
                        <div className="text-white font-medium">
                          {formatCurrency(withdrawal.amount_cents)}
                        </div>
                        <div className="text-sm text-gray-400">
                          {withdrawal.bank_name} • {new Date(withdrawal.created_at).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${getStatusColor(withdrawal.status)}`}>
                        {getStatusText(withdrawal.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Card */}
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="pt-6">
              <div className="text-gray-300 text-sm space-y-2">
                <p>• Saque mínimo: R$ 100,00</p>
                <p>• Saque máximo: R$ 1.000,00 por dia</p>
                <p>• Os saques são processados em até 2 dias úteis</p>
                <p>• Você recebe 60% do valor de cada venda</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
      <BottomNav />
    </div>
  );
};

export default Balance;