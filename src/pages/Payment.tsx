import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

export default function Payment() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = useUser();
  const { toast } = useToast();

  const handlePayNow = async () => {
    setLoading(true);
    try {
      // Aqui você implementaria a integração com gateway de pagamento
      // Por enquanto, vamos simular o pagamento
      
      const { error } = await supabase
        .from('profiles_private')
        .upsert({
          user_id: user?.id,
          payment_status: 'paid',
          paid_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;

      toast({
        title: "Pagamento confirmado!",
        description: "Seu acesso foi liberado com sucesso",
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
      // Define data de vencimento para 45 dias a partir de agora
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
            <CardTitle className="text-2xl text-center">Bem-vindo ao App!</CardTitle>
            <CardDescription className="text-center">
              Para acessar todas as funcionalidades, é necessário realizar o pagamento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center py-6">
              <p className="text-4xl font-bold text-primary">R$ 1,50</p>
              <p className="text-muted-foreground mt-2">Pagamento único</p>
            </div>

            <div className="space-y-4">
              <Button 
                onClick={handlePayNow}
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  "Pagar Agora"
                )}
              </Button>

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
