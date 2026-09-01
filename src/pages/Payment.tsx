import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft, CheckCircle2, CalendarDays } from "lucide-react";

interface SelectedPlan {
  id: string;
  name: string;
  priceCents: number;
  duration: string;
}

interface PaymentState {
  selectedPlans?: SelectedPlan[];
  totalCents?: number;
}

const formatCurrency = (cents: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);

export default function Payment() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUser();
  const { toast } = useToast();

  const paymentState: PaymentState = useMemo(() => {
    if (location.state?.selectedPlans && location.state?.totalCents !== undefined) {
      return location.state as PaymentState;
    }
    try {
      const saved = localStorage.getItem("intense:selected-plans");
      if (saved) {
        return JSON.parse(saved) as PaymentState;
      }
    } catch {
      // ignorar parse inválido
    }
    return {};
  }, [location.state]);

  const selectedPlans = paymentState.selectedPlans ?? [];
  const totalCents = paymentState.totalCents ?? 0;
  const hasSelection = selectedPlans.length > 0;

  const handlePayNow = async () => {
    if (!hasSelection) {
      toast({
        title: "Selecione um plano",
        description: "Escolha pelo menos um plano para continuar",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const planNames = selectedPlans.map((p) => p.name).join(", ");

      const { error } = await supabase
        .from('profiles_private')
        .upsert({
          user_id: user?.id,
          payment_status: 'paid',
          paid_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;

      localStorage.removeItem("intense:selected-plans");

      toast({
        title: "Pagamento confirmado!",
        description: `Acesso liberado para: ${planNames}`,
      });

      navigate('/');
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Erro",
        description: "Falha ao processar pagamento",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePayLater = async () => {
    setLoading(true);
    try {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 45);

      const { error } = await supabase
        .from('profiles_private')
        .upsert({
          user_id: user?.id,
          payment_status: 'pending',
          payment_due_date: dueDate.toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;

      toast({
        title: "Pagamento adiado",
        description: "Você tem 45 dias para realizar o pagamento",
      });

      navigate('/');
    } catch (error) {
      console.error('Payment later error:', error);
      toast({
        title: "Erro",
        description: "Falha ao processar solicitação",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark pb-16 pt-20">
      <Header title="Pagamento" />
      <div className="container max-w-md px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              {hasSelection ? "Resumo da assinatura" : "Bem-vindo ao App!"}
            </CardTitle>
            <CardDescription className="text-center">
              {hasSelection
                ? "Revise os planos selecionados antes de confirmar"
                : "Para acessar todas as funcionalidades, é necessário realizar o pagamento"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {hasSelection ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border bg-card/50 p-4">
                  <h4 className="mb-3 text-sm font-semibold text-white">
                    Planos incluídos
                  </h4>
                  <ul className="space-y-3">
                    {selectedPlans.map((plan) => (
                      <li
                        key={plan.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span className="text-white">{plan.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-white">
                            {formatCurrency(plan.priceCents)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {plan.duration}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-primary/10 p-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Valor total</p>
                    <div className="mt-1 flex items-center gap-2 text-sm text-primary">
                      <CalendarDays className="h-4 w-4" />
                      <span>Renovação unificada</span>
                    </div>
                  </div>
                  <p className="text-3xl font-bold text-primary">
                    {formatCurrency(totalCents)}
                  </p>
                </div>

                <Button
                  onClick={() => navigate("/planos")}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Alterar planos
                </Button>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-4xl font-bold text-primary">R$ 1,50</p>
                <p className="text-muted-foreground mt-2">Pagamento único</p>
              </div>
            )}

            <div className="space-y-4">
              <Button 
                onClick={handlePayNow}
                disabled={loading || !hasSelection}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  hasSelection ? "Pagar Agora" : "Selecionar planos"
                )}
              </Button>

              {!hasSelection && (
                <Button 
                  onClick={() => navigate("/planos")}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  Ver planos disponíveis
                </Button>
              )}

              <Button 
                onClick={handlePayLater}
                disabled={loading}
                variant="outline"
                className="w-full"
                size="lg"
              >
                Pagar Depois (45 dias)
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Ao clicar em "Pagar Depois", você terá 45 dias para realizar o pagamento 
              e continuar usando o aplicativo normalmente.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
