
import { Header } from "@/components/Header";
import { ReferralGrid } from "@/components/referrals/ReferralGrid";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { RefreshCcw } from "lucide-react";

export default function Referrals() {
  const [showJoinButton, setShowJoinButton] = useState(true);
  const [referralCode, setReferralCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  
  const handleJoinRanking = () => {
    setShowJoinButton(false);
  };
  
  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralCode.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, insira um código de indicação válido",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // First check if the columns exist
      let columnsExist = true;
      try {
        const { error } = await supabase.rpc('check_column_exists', { 
          table_name: 'profiles', 
          column_name: 'referred_by' 
        });
        if (error) {
          columnsExist = false;
          toast({
            title: "Aviso",
            description: "O sistema de indicações ainda não está totalmente disponível. Tente novamente mais tarde.",
            variant: "default",
          });
          return;
        }
      } catch (error) {
        columnsExist = false;
        toast({
          title: "Aviso",
          description: "O sistema de indicações ainda não está totalmente disponível. Tente novamente mais tarde.",
          variant: "default",
        });
        return;
      }
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Erro",
          description: "Você precisa estar logado para usar um código de indicação",
          variant: "destructive",
        });
        return;
      }
      
      // Find the referrer using the code
      const { data: referrer, error: referrerError } = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', referralCode)
        .single();
      
      if (referrerError || !referrer) {
        toast({
          title: "Erro",
          description: "Código de indicação inválido",
          variant: "destructive",
        });
        return;
      }
      
      // Check if user has already used a referral code
      const { data: currentProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (profileError) {
        toast({
          title: "Erro",
          description: "Erro ao verificar seu perfil",
          variant: "destructive",
        });
        return;
      }
      
      if (currentProfile && 'referred_by' in currentProfile && currentProfile.referred_by) {
        toast({
          title: "Informação",
          description: "Você já usou um código de indicação anteriormente",
          variant: "default",
        });
        return;
      }
      
      // Update the referrer's referral count
      try {
        await supabase
          .from('profiles')
          .update({ 
            referrals: supabase.rpc('increment_referrals', { row_id: referrer.id })
          })
          .eq('id', referrer.id);
      } catch (error) {
        console.warn('Could not update referrals count:', error);
        toast({
          title: "Aviso",
          description: "Não foi possível atualizar o contador de indicações",
          variant: "default",
        });
      }
      
      // Mark current user as referred
      try {
        await supabase
          .from('profiles')
          .update({ referred_by: referrer.id })
          .eq('user_id', user.id);
      } catch (error) {
        console.warn('Could not update referred_by:', error);
        toast({
          title: "Aviso",
          description: "Não foi possível registrar sua indicação",
          variant: "default",
        });
        return;
      }
      
      toast({
        title: "Sucesso!",
        description: "Código de indicação aplicado com sucesso!",
        variant: "default",
      });
      
      setReferralCode("");
      // Force the page to refresh to show updated rankings
      window.location.reload();
    } catch (error) {
      console.error('Error applying referral code:', error);
      toast({
        title: "Erro",
        description: "Erro ao processar o código de indicação",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Ranking de Indicações" />
      <main className="pt-16">
        <div className="container mx-auto p-4">
          <div className="mb-8 bg-black/30 rounded-lg p-4">
            <h2 className="text-xl font-bold text-white mb-4">Usar Código de Indicação</h2>
            <form onSubmit={handleCodeSubmit} className="flex space-x-2">
              <Input
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="Digite o código de indicação"
                className="bg-dark-lighter border-gray-700"
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 
                  <RefreshCcw className="h-4 w-4 animate-spin" /> : 
                  "Aplicar"}
              </Button>
            </form>
          </div>
        </div>
        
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
