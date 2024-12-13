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

  const createInitialProfile = async (userId: string) => {
    try {
      const initialProfile = {
        user_id: userId,
        full_name: "Novo Usuário",
        age: 18,
        marital_status: "single",
        city: "",
        state: "",
        privacy_settings: {
          bio: "public",
          contact: "private",
          interests: "public"
        }
      };

      const { data: newProfile, error } = await supabase
        .from('profiles')
        .insert(initialProfile)
        .select()
        .maybeSingle();

      if (error) throw error;
      return newProfile;
    } catch (error) {
      console.error('Erro ao criar perfil inicial:', error);
      throw error;
    }
  };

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
        // Criar perfil inicial se não existir
        const newProfile = await createInitialProfile(userId);
        
        toast({
          title: "Bem-vindo!",
          description: "Por favor, complete suas informações de perfil.",
        });

        // Parse e define o novo perfil
        const privacySettings: PrivacySettings = {
          bio: "public",
          contact: "private",
          interests: "public"
        };

        const typedProfile: Profile = {
          ...newProfile,
          privacy_settings: privacySettings,
          contact_info: null,
          interests: []
        };

        setProfile(typedProfile);
        return;
      }

      // Parse privacy settings com verificação de tipo adequada
      const privacySettings: PrivacySettings = {
        bio: (data.privacy_settings as any)?.bio === 'private' ? 'private' : 'public',
        contact: (data.privacy_settings as any)?.contact === 'private' ? 'private' : 'public',
        interests: (data.privacy_settings as any)?.interests === 'private' ? 'private' : 'public'
      };

      // Cria um objeto Profile com tipagem correta
      const typedProfile: Profile = {
        ...data,
        privacy_settings: privacySettings,
        contact_info: data.contact_info as Profile['contact_info'],
        interests: Array.isArray(data.interests) ? data.interests : []
      };

      setProfile(typedProfile);
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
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