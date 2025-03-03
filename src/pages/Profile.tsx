import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupabaseClient, useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileActions } from "@/components/profile/ProfileActions";
import { StatusCards } from "@/components/profile/StatusCards";
import { GallerySection } from "@/components/profile/GallerySection";
import { Card, CardContent } from "@/components/ui/card";
import { Copy } from "lucide-react";

interface Profile {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  avatar_url: string;
  age: number;
  city: string;
  state: string;
  is_couple: boolean;
  partner_name: string | null;
  partner_age: number | null;
  partner_avatar_url: string | null;
  is_premium?: boolean;
  referral_code?: string;
  referrals?: number;
}

interface Photo {
  id: string;
  photo_url: string;
  caption: string | null;
  created_at: string;
}

export default function Profile() {
  const supabase = useSupabaseClient();
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [referralFeatureAvailable, setReferralFeatureAvailable] = useState(false);

  useEffect(() => {
    if (user) {
      getProfile();
      getPhotos();
      checkReferralFeature();
    }
  }, [user]);

  const checkReferralFeature = async () => {
    try {
      const { error } = await supabase.rpc('check_column_exists', { 
        table_name: 'profiles', 
        column_name: 'referral_code' 
      });
      if (!error) {
        setReferralFeatureAvailable(true);
      }
    } catch (error) {
      console.warn('Could not check if referral feature is available:', error);
    }
  };

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      
      if (data) {
        // Check if referral code feature is available
        let columnsExist = false;
        try {
          const { data: checkData, error: checkError } = await supabase.rpc('check_column_exists', { 
            table_name: 'profiles', 
            column_name: 'referral_code' 
          });
          
          if (!checkError && checkData) {
            columnsExist = true;
          }
        } catch (error) {
          console.warn('Could not check if columns exist:', error);
        }
        
        if (columnsExist) {
          // Generate referral code if none exists
          if (!data.referral_code) {
            const referralCode = await getSequentialCode();
            try {
              await updateReferralCode(data.id, referralCode);
              data.referral_code = referralCode;
            } catch (error) {
              console.warn('Could not update referral code:', error);
            }
          }
          
          // Make sure referrals has a value
          if (data.referrals === undefined || data.referrals === null) {
            data.referrals = 0;
          }
        }
        
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSequentialCode = async (): Promise<string> => {
    try {
      const { data, error } = await supabase.rpc('get_next_referral_code');
      
      if (!error && data) {
        return data;
      } else {
        return generateRandomCode();
      }
    } catch (error) {
      console.warn("Could not get sequential code, using random:", error);
      return generateRandomCode();
    }
  };

  const generateRandomCode = (): string => {
    const randomPart = Math.floor(Math.random() * 100);
    return randomPart.toString().padStart(2, '0');
  };

  const updateReferralCode = async (userId: string, referralCode: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ referral_code: referralCode })
        .eq('id', userId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error updating referral code:', error);
      throw error;
    }
  };

  const copyReferralCode = () => {
    if (profile?.referral_code) {
      navigator.clipboard.writeText(profile.referral_code);
      toast({
        title: "Código copiado!",
        description: "Código de indicação copiado para a área de transferência",
      });
    }
  };

  const getPhotos = async () => {
    try {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setPhotos(data || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (loading || !profile) {
    return <div className="min-h-screen bg-dark flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-dark">
      <ProfileHeader 
        profile={profile}
        isOwnProfile={true}
      />
      
      <StatusCards profile={profile} />

      <div className="container max-w-md p-6 space-y-6">
        {referralFeatureAvailable && (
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
        )}

        <GallerySection
          photos={photos}
          userId={user?.id || ""}
          onPhotosUpdate={getPhotos}
        />

        <Button onClick={handleLogout} variant="destructive" className="w-full">
          Logout
        </Button>
      </div>
      
      <BottomNav />
    </div>
  );
}
