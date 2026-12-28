import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { ChevronLeft, Copy } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileActions } from "./ProfileActions";
import { PhotoGallery } from "./PhotoGallery";
import { ProfileStats } from "./ProfileStats";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { OptimizedLoader } from "../common/OptimizedLoader";
import { PromoterSection } from "../promoter/PromoterSection";
import { PromoterAdminToggle } from "../promoter/PromoterAdminToggle";

export function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = useUser();
  const queryClient = useQueryClient();

  // Fetch all data in parallel with React Query for optimal caching
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: async () => {
      if (!userId) throw new Error('No user ID');

      // First fetch the profile to get the profile.id
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      if (!profile) {
        toast({
          title: "Perfil não encontrado",
          description: "O perfil solicitado não existe",
          variant: "destructive",
        });
        navigate('/');
        throw new Error('Profile not found');
      }

      // Now fetch photos and rating using the correct profile.id
      const [photosRes, ratingRes] = await Promise.allSettled([
        supabase
          .from('gallery_photos')
          .select('*')
          .eq('profile_id', profile.id)
          .order('created_at', { ascending: true }),
        currentUser
          ? supabase
              .from('profile_ratings')
              .select('rating')
              .eq('profile_id', profile.id)
              .eq('rater_id', currentUser.id)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null })
      ]);

      // Handle photos
      const photos = photosRes.status === 'fulfilled' ? photosRes.value.data || [] : [];

      // Handle rating
      const userRating = ratingRes.status === 'fulfilled' && ratingRes.value.data 
        ? ratingRes.value.data.rating 
        : undefined;

      return { profile, photos, userRating };
    },
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    retry: 1,
  });

  const profile = profileData?.profile;
  const photos = profileData?.photos || [];
  const userRating = profileData?.userRating;

  // Memoized handlers
  const getPhotos = useMemo(() => async () => {
    // Invalidate and refetch photos
    queryClient.invalidateQueries({ queryKey: ['user-profile', userId] });
  }, [queryClient, userId]);

  const copyReferralCode = useMemo(() => () => {
    const referralCode = (profile as any)?.referral_code;
    if (referralCode) {
      navigator.clipboard.writeText(referralCode);
      toast({
        title: "Código copiado!",
        description: "Código de indicação copiado para a área de transferência",
      });
    }
  }, [profile, toast]);

  const startChat = useMemo(() => () => {
    if (!currentUser || !profile) return;
    navigate(`/direct/${profile.user_id}`);
  }, [currentUser, profile, navigate]);

  const handleRatingUpdate = useMemo(() => (newRating: number) => {
    // Invalidate query to refresh profile with new rating
    queryClient.invalidateQueries({ queryKey: ['user-profile', userId] });
  }, [queryClient, userId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <OptimizedLoader text="Carregando perfil..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center text-white">
        <h1 className="text-2xl mb-4">Perfil não encontrado</h1>
        <button 
          onClick={() => navigate('/')} 
          className="text-primary hover:underline"
        >
          Voltar para o início
        </button>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.user_id;

  return (
    <div className="min-h-screen bg-dark">
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-6 left-6 text-white p-2 z-10"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>

      <ProfileHeader 
        profile={profile}
        isOwnProfile={isOwnProfile}
      />

      {!isOwnProfile && (
        <div className="px-4 relative z-10">
          <ProfileActions 
            onStartChat={startChat}
            profileId={profile.id}
            profileUserId={profile.user_id}
          />
          <ProfileStats
            age={profile.age}
            partnerAge={profile.is_couple ? profile.partner_age : null}
            averageRating={profile.average_rating}
            ratingCount={profile.rating_count}
            createdAt={profile.created_at}
          />
        </div>
      )}

      {!isOwnProfile && <PromoterAdminToggle userId={profile.user_id} />}
      <PromoterSection promoterId={profile.user_id} />

      {/* Referral Code Card - only show for own profile or if code exists */}
      {(isOwnProfile || (profile as any)?.referral_code) && (
        <div className="container max-w-md p-6">
          <Card className="bg-dark-lighter border border-gray-800">
            <CardContent className="p-4">
              <h3 className="text-white font-semibold mb-2">
                {isOwnProfile ? "Meu Código de Indicação" : "Código de Indicação"}
              </h3>
              <div className="flex items-center justify-between bg-black/30 rounded p-3">
                <span className="text-gray-300">
                  {(profile as any)?.referral_code || 'Código não disponível'}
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
              {(((profile as any)?.referrals > 0) || isOwnProfile) && (
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-gray-400">Total de Indicações:</span>
                  <span className="text-white font-bold">{(profile as any)?.referrals || 0}</span>
                </div>
              )}
              {isOwnProfile && (
                <div className="mt-2">
                  <Button 
                    variant="outline" 
                    className="w-full text-primary border-primary hover:bg-primary/10"
                    onClick={() => navigate('/referrals')}
                  >
                    Ver Ranking de Indicações
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="container max-w-md p-6">
        <Card className="bg-dark-lighter border border-gray-800">
          <CardContent className="p-4">
            <h3 className="text-white font-semibold mb-4">Galeria de Fotos</h3>
            <PhotoGallery
              photos={photos}
              profileId={profile?.id || ""}
              onPhotosUpdate={getPhotos}
              canUpload={userId === currentUser?.id}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
