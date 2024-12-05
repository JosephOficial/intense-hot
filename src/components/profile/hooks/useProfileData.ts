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

      if (error) throw error;
      if (data) {
        const privacySettings = {
          bio: ((data.privacy_settings as any)?.bio === 'private' ? 'private' : 'public') as 'public' | 'private',
          contact: ((data.privacy_settings as any)?.contact === 'private' ? 'private' : 'public') as 'public' | 'private',
          interests: ((data.privacy_settings as any)?.interests === 'private' ? 'private' : 'public') as 'public' | 'private'
        };

        // Ensure contact_info has the correct structure
        const contactInfo = typeof data.contact_info === 'object' ? {
          email: data.contact_info?.email || undefined,
          phone: data.contact_info?.phone || undefined,
          social: {
            instagram: data.contact_info?.social?.instagram || undefined,
            twitter: data.contact_info?.social?.twitter || undefined,
            facebook: data.contact_info?.social?.facebook || undefined
          }
        } : {
          email: undefined,
          phone: undefined,
          social: {
            instagram: undefined,
            twitter: undefined,
            facebook: undefined
          }
        };

        const profileData: Profile = {
          ...data,
          privacy_settings: privacySettings,
          contact_info: contactInfo,
        };
        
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

  return { profile, loading, refreshProfile: getProfile };
}