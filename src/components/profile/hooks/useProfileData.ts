import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Profile } from "../types";

export function useProfileData(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (userId) {
      getProfile();
    }
  }, [userId]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!userId) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          toast({
            title: "Perfil não encontrado",
            description: "O perfil que você procura não existe",
            variant: "destructive",
          });
          return;
        }
        throw error;
      }

      if (data) {
        // Ensure privacy_settings has the correct shape
        const privacySettings = data.privacy_settings as Profile['privacy_settings'] || {
          bio: 'public',
          contact: 'private',
          interests: 'public'
        };

        // Ensure contact_info has the correct shape
        const contactInfo = data.contact_info ? {
          email: (data.contact_info as any)?.email as string | undefined,
          phone: (data.contact_info as any)?.phone as string | undefined,
          social: {
            instagram: (data.contact_info as any)?.social?.instagram as string | undefined,
            twitter: (data.contact_info as any)?.social?.twitter as string | undefined,
            facebook: (data.contact_info as any)?.social?.facebook as string | undefined,
          }
        } : null;

        // Create a properly typed profile object
        const typedProfile: Profile = {
          ...data,
          privacy_settings: privacySettings,
          interests: data.interests || [],
          contact_info: contactInfo,
        };

        setProfile(typedProfile);
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Erro",
        description: error.message || "Falha ao carregar perfil",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return { profile, loading, refreshProfile: getProfile };
}