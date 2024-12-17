import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Profile } from "@/components/profile/types";

interface PrivacySettings {
  bio: "public" | "private";
  contact: "public" | "private";
  interests: "public" | "private";
}

export function useProfileData(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const createInitialProfile = async (uid: string) => {
    try {
      const initialProfile = {
        user_id: uid,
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
      if (!userId) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        // Create initial profile if none exists
        const newProfile = await createInitialProfile(userId);
        
        toast({
          title: "Bem-vindo!",
          description: "Por favor, complete suas informações de perfil.",
        });

        // Parse and set the new profile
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

      // Parse privacy settings with proper type checking
      const privacySettings: PrivacySettings = {
        bio: (data.privacy_settings as any)?.bio === 'private' ? 'private' : 'public',
        contact: (data.privacy_settings as any)?.contact === 'private' ? 'private' : 'public',
        interests: (data.privacy_settings as any)?.interests === 'private' ? 'private' : 'public'
      };

      // Create a Profile object with correct typing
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
    getProfile();
  }, [userId]);

  return { profile, loading, refreshProfile: getProfile };
}