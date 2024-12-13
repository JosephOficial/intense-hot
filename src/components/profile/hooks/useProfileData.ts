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

        // Create a properly typed profile object
        const typedProfile: Profile = {
          ...data,
          privacy_settings: privacySettings,
          interests: data.interests || [],
          contact_info: data.contact_info || null,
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