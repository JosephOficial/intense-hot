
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
      
      // Check if columns exist
      const { data: columnsData, error: columnsError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);
      
      if (columnsError) {
        console.error('Error checking columns:', columnsError);
        toast({
          title: "Erro",
          description: "Erro ao verificar a estrutura do banco de dados",
          variant: "destructive",
        });
        return;
      }
      
      const hasReferralCodeColumn = columnsData.length > 0 && 'referral_code' in columnsData[0];
      const hasReferralsColumn = columnsData.length > 0 && 'referrals' in columnsData[0];
      const hasReferredByColumn = columnsData.length > 0 && 'referred_by' in columnsData[0];
      
      if (!hasReferralCodeColumn) {
        toast({
          title: "Erro",
          description: "Sistema de indicações não está disponível no momento",
          variant: "destructive",
        });
        return;
      }
      
      // Find the referrer using the code
      const { data: referrer, error: referrerError } = await supabase
        .from('profiles')
        .select('id' + (hasReferralsColumn ? ', referrals' : ''))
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
      
      // Check if user has already used a referral code (if column exists)
      if (hasReferredByColumn) {
        const { data: currentProfile, error: profileError } = await supabase
          .from('profiles')
          .select('referred_by')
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
        
        if (currentProfile && currentProfile.referred_by) {
          toast({
            title: "Informação",
            description: "Você já usou um código de indicação anteriormente",
            variant: "default",
          });
          return;
        }
      }
      
      // Update the referrer's referral count if the column exists
      if (hasReferralsColumn) {
        const newReferralCount = (referrer.referrals || 0) + 1;
        
        const updateData: any = { referrals: newReferralCount };
        
        const { error: updateError } = await supabase
          .from('profiles')
          .update(updateData)
          .eq('id', referrer.id);
          
        if (updateError) {
          toast({
            title: "Erro",
            description: "Erro ao atualizar indicações",
            variant: "destructive",
          });
          return;
        }
      }
      
      // Mark current user as referred if column exists
      if (hasReferredByColumn) {
        const updateData: any = { referred_by: referrer.id };
        
        const { error: userUpdateError } = await supabase
          .from('profiles')
          .update(updateData)
          .eq('user_id', user.id);
          
        if (userUpdateError) {
          toast({
            title: "Erro",
            description: "Erro ao atualizar seu perfil",
            variant: "destructive",
          });
          return;
        }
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
