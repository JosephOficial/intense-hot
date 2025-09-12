import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, DollarSign } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Withdraw = () => {
  const [formData, setFormData] = useState({
    amount: '',
    bankName: '',
    accountType: '',
    agency: '',
    accountNumber: '',
    accountHolderName: '',
    accountHolderDocument: ''
  });
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const user = useUser();

  useEffect(() => {
    if (user) {
      fetchBalance();
    }
  }, [user]);

  const fetchBalance = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_balances')
        .select('available_balance_cents')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setBalance(data?.available_balance_cents || 0);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (cents: number) => {
    return `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const amountInCents = Math.round(parseFloat(formData.amount.replace(',', '.')) * 100);

      // Validations
      if (amountInCents < 10000) {
        throw new Error('Valor mínimo de saque é R$ 100,00');
      }
      
      if (amountInCents > 100000) {
        throw new Error('Valor máximo de saque é R$ 1.000,00 por dia');
      }

      if (amountInCents > balance) {
        throw new Error('Saldo insuficiente');
      }

      if (!formData.bankName || !formData.accountType || !formData.agency || 
          !formData.accountNumber || !formData.accountHolderName || !formData.accountHolderDocument) {
        throw new Error('Todos os campos são obrigatórios');
      }

      // Create withdrawal
      const { error } = await supabase
        .from('creator_withdrawals')
        .insert({
          user_id: user?.id,
          amount_cents: amountInCents,
          bank_name: formData.bankName,
          account_type: formData.accountType,
          agency: formData.agency,
          account_number: formData.accountNumber,
          account_holder_name: formData.accountHolderName,
          account_holder_document: formData.accountHolderDocument
        });

      if (error) throw error;

      // Update balance (subtract withdrawn amount and add to pending)
      // Get current balance first
      const { data: currentBalance, error: getBalanceError } = await supabase
        .from('creator_balances')
        .select('available_balance_cents, pending_balance_cents')
        .eq('user_id', user?.id)
        .single();

      if (getBalanceError) throw getBalanceError;

      const { error: balanceError } = await supabase
        .from('creator_balances')
        .update({ 
          available_balance_cents: currentBalance.available_balance_cents - amountInCents,
          pending_balance_cents: currentBalance.pending_balance_cents + amountInCents,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user?.id);

      if (balanceError) throw balanceError;

      toast({
        title: "Saque solicitado!",
        description: "Sua solicitação de saque foi enviada e será processada em até 2 dias úteis.",
      });

      navigate('/balance');
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Solicitar Saque" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4">
          <Card className="bg-gray-900 border-gray-800 mb-6">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Saldo Disponível
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">
                {formatCurrency(balance)}
              </div>
            </CardContent>
          </Card>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Valor do Saque</CardTitle>
              </CardHeader>
              <CardContent>
                <Label htmlFor="amount" className="text-white">Valor (R$)</Label>
                <Input
                  id="amount"
                  type="text"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  placeholder="100,00"
                  className="bg-gray-800 border-gray-700 text-white"
                  required
                />
                <p className="text-sm text-gray-400 mt-1">
                  Mínimo: R$ 100,00 • Máximo: R$ 1.000,00
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Dados Bancários</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="bankName" className="text-white">Banco</Label>
                  <Input
                    id="bankName"
                    value={formData.bankName}
                    onChange={(e) => handleInputChange('bankName', e.target.value)}
                    placeholder="Ex: Banco do Brasil, Caixa, Itaú..."
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="accountType" className="text-white">Tipo de Conta</Label>
                  <Select value={formData.accountType} onValueChange={(value) => handleInputChange('accountType', value)}>
                    <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                      <SelectValue placeholder="Selecione o tipo de conta" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conta_corrente">Conta Corrente</SelectItem>
                      <SelectItem value="conta_poupanca">Conta Poupança</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="agency" className="text-white">Agência</Label>
                    <Input
                      id="agency"
                      value={formData.agency}
                      onChange={(e) => handleInputChange('agency', e.target.value)}
                      placeholder="0000"
                      className="bg-gray-800 border-gray-700 text-white"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="accountNumber" className="text-white">Conta</Label>
                    <Input
                      id="accountNumber"
                      value={formData.accountNumber}
                      onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                      placeholder="00000-0"
                      className="bg-gray-800 border-gray-700 text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="accountHolderName" className="text-white">Nome do Titular</Label>
                  <Input
                    id="accountHolderName"
                    value={formData.accountHolderName}
                    onChange={(e) => handleInputChange('accountHolderName', e.target.value)}
                    placeholder="Nome completo do titular da conta"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="accountHolderDocument" className="text-white">CPF/CNPJ</Label>
                  <Input
                    id="accountHolderDocument"
                    value={formData.accountHolderDocument}
                    onChange={(e) => handleInputChange('accountHolderDocument', e.target.value)}
                    placeholder="000.000.000-00"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/balance')}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary/90 text-white"
              >
                {loading ? "Processando..." : "Solicitar Saque"}
              </Button>
            </div>
          </form>
        </div>
      </ScrollArea>
      <BottomNav />
    </div>
  );
};

export default Withdraw;