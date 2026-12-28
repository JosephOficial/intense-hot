import { PromoterSection } from "@/components/promoter/PromoterSection";
import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { StatusCards } from "@/components/profile/StatusCards";
import { PhotoGallery } from "@/components/profile/PhotoGallery";
import { Card, CardContent } from "@/components/ui/card";
import { Copy } from "lucide-react";
import { useOptimizedProfile } from "@/hooks/useOptimizedProfile";
import { useReferralBalance } from "@/hooks/useReferralBalance";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export default function Profile() {
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const { 
    profile, 
    photos, 
    loading, 
    refetch 
  } = useOptimizedProfile();

  const { balance, loading: balanceLoading } = useReferralBalance();

  const copyReferralCode = () => {
    if (profile?.referral_code) {
      navigator.clipboard.writeText(profile.referral_code);
      toast({
        title: "Código copiado!",
        description: "Código de indicação copiado para a área de transferência",
        variant: "default",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleAvatarUpdate = (newUrl: string) => {
    console.log('📸 Profile.tsx: Avatar atualizado para:', newUrl);
    // Force immediate refetch
    refetch();
  };

  const handleProfileUpdate = () => {
    refetch();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pb-28">
      {profile && (
        <>
          <ProfileHeader 
            profile={profile}
            isOwnProfile={true}
            onAvatarUpdate={handleAvatarUpdate}
            onProfileUpdate={handleProfileUpdate}
          />
          
          <StatusCards profile={profile} />
          {profile.user_id && <PromoterSection promoterId={profile.user_id} />}

          <div className="container max-w-7xl mx-auto px-4 md:px-6 space-y-6">
            {/* Grid 2 colunas no desktop, 1 no mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              
              {/* Coluna 1: Card de Indicação */}
              <Card className="bg-dark-lighter border border-gray-800 h-full">
                <CardContent className="p-4">
                  <h3 className="text-white font-semibold mb-3">Meu Código de Indicação</h3>
                  <div className="flex items-center justify-between bg-black/30 rounded p-3">
                    <span className="text-gray-300 font-mono text-lg tracking-wider">
                      {profile.referral_code || 'Gerando...'}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-gray-400 hover:text-primary" 
                      onClick={copyReferralCode}
                      disabled={!profile.referral_code}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Total de Indicações:</span>
                      <span className="text-white font-bold">{profile.referrals || 0}</span>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-gray-700">
                      <span className="text-gray-400">Comissões Acumuladas:</span>
                      <span className="text-primary font-bold text-lg">
                        {balanceLoading ? '...' : `R$ ${((balance?.available_balance_cents || 0) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <Button 
                      variant="outline" 
                      className="w-full text-primary border-primary hover:bg-primary/10"
                      onClick={() => navigate('/referrals')}
                    >
                      Ver Ranking de Indicações
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Coluna 2: Galeria em Carrossel */}
              <Card className="bg-dark-lighter border border-gray-800 h-full">
                <CardContent className="p-4">
                  <PhotoGallery
                    photos={photos}
                    profileId={profile.id}
                    onPhotosUpdate={refetch}
                    canUpload={true}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Botão Logout (largura total) */}
            <Button onClick={handleLogout} variant="destructive" className="w-full">
              Sair
            </Button>
          </div>
      </>
      )}
      
      <BottomNav />
    </div>
  );
}