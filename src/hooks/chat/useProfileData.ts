import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Profile } from "@/components/profile/types";
import { Json } from "@/integrations/supabase/types";

interface PrivacySettings {
  bio: "public" | "private";
  contact: "public" | "private";
  interests: "public" | "private";
}

export function useProfileData(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!userId) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        toast({
          title: "Perfil não encontrado",
          description: "O perfil que você está procurando não existe",
          variant: "destructive",
        });
        return;
      }

      // Parse privacy settings with proper type checking
      const privacySettings: PrivacySettings = {
        bio: (data.privacy_settings as any)?.bio === 'private' ? 'private' : 'public',
        contact: (data.privacy_settings as any)?.contact === 'private' ? 'private' : 'public',
        interests: (data.privacy_settings as any)?.interests === 'private' ? 'private' : 'public'
      };

      // Create a properly typed Profile object
      const typedProfile: Profile = {
        ...data,
        privacy_settings: privacySettings,
        contact_info: data.contact_info as Profile['contact_info'],
        interests: Array.isArray(data.interests) ? data.interests : []
      };

      setProfile(typedProfile);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar perfil",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      getProfile();
    }
  }, [userId]);

  return { profile, loading, refreshProfile: getProfile };
}