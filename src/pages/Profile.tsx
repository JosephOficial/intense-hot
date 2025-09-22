import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { StatusCards } from "@/components/profile/StatusCards";
import { GallerySection } from "@/components/profile/GallerySection";
import { Card, CardContent } from "@/components/ui/card";
import { Copy } from "lucide-react";
import { useOptimizedProfile } from "@/hooks/useOptimizedProfile";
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
    // The avatar update is handled by the optimized hook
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

  if (!profile) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="text-white text-center">
          <p>Perfil não encontrado</p>
          <Button onClick={() => navigate('/register')} className="mt-4">
            Criar Perfil
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark">
      <ProfileHeader 
        profile={profile}
        isOwnProfile={true}
        onAvatarUpdate={handleAvatarUpdate}
        onProfileUpdate={handleProfileUpdate}
      />
      
      <StatusCards profile={profile} />

      <div className="container max-w-md p-6 space-y-6">
        {/* Referral Code Card */}
        <Card className="bg-dark-lighter border border-gray-800">
          <CardContent className="p-4">
            <h3 className="text-white font-semibold mb-2">Meu Código de Indicação</h3>
            <div className="flex items-center justify-between bg-black/30 rounded p-3">
              <span className="text-gray-300">
                {profile.referral_code || 'Código não disponível'}
              </span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-gray-400 hover:text-primary" 
                onClick={copyReferralCode}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-gray-400">Total de Indicações:</span>
              <span className="text-white font-bold">{profile.referrals || 0}</span>
            </div>
            <div className="mt-2">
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

        <GallerySection
          photos={photos}
          userId={user?.id || ""}
          onPhotosUpdate={refetch}
        />

        <Button onClick={handleLogout} variant="destructive" className="w-full">
          Logout
        </Button>
      </div>
      
      <BottomNav />
    </div>
  );
}