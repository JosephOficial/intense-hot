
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
import { safeGet, columnExists } from "@/utils/supabaseHelpers";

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

  useEffect(() => {
    if (user) {
      getProfile();
      getPhotos();
    }
  }, [user]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!user) return;

      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      const hasReferralsColumn = await columnExists('profiles', 'referrals');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      
      if (data) {
        // Generate referral code if none exists and column exists
        let referralCode = hasReferralCodeColumn ? safeGet(data, 'referral_code', null) : null;
        
        if (!referralCode && hasReferralCodeColumn) {
          referralCode = await generateReferralCode();
          if (referralCode) {
            await updateReferralCode(safeGet(data, 'id', ''), referralCode);
            data.referral_code = referralCode;
          }
        }
        
        // Create a profile object with the safe data
        const profileData: Profile = {
          id: safeGet(data, 'id', ''),
          user_id: safeGet(data, 'user_id', ''),
          username: safeGet(data, 'username', ''),
          full_name: safeGet(data, 'full_name', ''),
          avatar_url: safeGet(data, 'avatar_url', ''),
          age: safeGet(data, 'age', 0),
          city: safeGet(data, 'city', ''),
          state: safeGet(data, 'state', ''),
          is_couple: safeGet(data, 'is_couple', false),
          partner_name: safeGet(data, 'partner_name', null),
          partner_age: safeGet(data, 'partner_age', null),
          partner_avatar_url: safeGet(data, 'partner_avatar_url', null),
        };
        
        // Add optional fields only if they exist
        if (hasReferralCodeColumn) {
          profileData.referral_code = referralCode || undefined;
        }
        
        if (hasReferralsColumn) {
          profileData.referrals = safeGet(data, 'referrals', 0);
        }
        
        setProfile(profileData);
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

  const generateReferralCode = async (): Promise<string> => {
    // Check if the user is the first user
    try {
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      
      if (!hasReferralCodeColumn) {
        return '00';
      }
      
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.error('Error counting profiles:', error);
        return '00'; // Default to 00 if there's an error
      }
      
      if (count === 0 || count === 1) {
        return '00'; // First user gets 00
      } else {
        // For subsequent users, get the next available code
        const { data, error: queryError } = await supabase
          .from('profiles')
          .select('referral_code')
          .order('referral_code', { ascending: false })
          .limit(1);
          
        if (queryError || !data || data.length === 0) {
          return '01'; // Start with 01 if no previous codes
        }
        
        // Get the highest existing code and increment
        const highestCode = safeGet(data[0], 'referral_code', '00');
        if (!highestCode || !highestCode.match(/^\d+$/)) {
          return '01'; // If the format is unexpected, start with 01
        }
        
        // Parse the code and increment
        const codeNumber = parseInt(highestCode, 10);
        const nextCode = (codeNumber + 1).toString().padStart(2, '0');
        return nextCode;
      }
    } catch (error) {
      console.error('Error generating sequential code:', error);
      return '00'; // Default if anything goes wrong
    }
  };
  
  const updateReferralCode = async (userId: string, referralCode: string) => {
    try {
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      
      if (!hasReferralCodeColumn) {
        console.error('Cannot update referral_code: column does not exist');
        return;
      }
      
      // Use the safeUpdateProfile helper to update only if the column exists
      const updateData: Record<string, any> = {};
      updateData.referral_code = referralCode;
      
      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error updating referral code:', error);
    }
  };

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
