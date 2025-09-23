import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { CreatorCard } from "@/components/divulgacoes/CreatorCard";
import { CreatorProfile } from "@/types/divulgacoes";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Divulgacoes = () => {
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchCreators();
  }, []);

  const fetchCreators = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('creator_profiles')
        .select('*')
        .eq('is_active', true)
        .order('total_sales', { ascending: false });

      if (error) throw error;
      
      // Move user's own profile to first position if it exists
      let sortedCreators = data || [];
      if (user) {
        const userProfileIndex = sortedCreators.findIndex(c => c.user_id === user.id);
        if (userProfileIndex > 0) {
          const userProfile = sortedCreators.splice(userProfileIndex, 1)[0];
          sortedCreators.unshift(userProfile);
        }
      }
      
      setCreators(sortedCreators);
    } catch (error) {
      console.error('Error fetching creators:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os perfis.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (creatorId: string, priceInCents: number) => {
    try {
      const { data, error } = await supabase.functions.invoke('create-content-purchase', {
        body: { creator_id: creatorId, amount_cents: priceInCents }
      });

      if (error) throw error;

      // Open PIX payment in new tab
      if (data?.payment_url) {
        window.open(data.payment_url, '_blank');
      }

      toast({
        title: "Compra iniciada",
        description: "Você será redirecionado para o pagamento PIX.",
      });
    } catch (error) {
      console.error('Error creating purchase:', error);
      toast({
        title: "Erro",
        description: "Não foi possível processar a compra.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark pb-16">
        <Header title="Divulgações" />
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Carregando perfis...</div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Divulgações" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4">
          <h1 className="text-2xl font-bold text-white mb-6">Divulgações</h1>
          
          <div className="mb-6 flex justify-center">
            <Button 
              onClick={() => window.location.href = '/divulgue-aqui'}
              className="bg-primary text-primary-foreground hover:bg-primary-hover px-8 py-3 text-lg font-semibold"
            >
              Divulgue aqui
            </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {creators.map((creator, index) => (
              <CreatorCard
                key={creator.id}
                creator={creator}
                position={index + 1}
                onPurchase={() => handlePurchase(creator.id, creator.price_cents)}
                onDelete={fetchCreators}
              />
            ))}
          </div>
        </div>
      </ScrollArea>
      <BottomNav />
    </div>
  );
};

export default Divulgacoes;