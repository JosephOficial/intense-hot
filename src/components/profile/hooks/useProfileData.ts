import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Profile } from "../types";

interface ContactInfo {
  email?: string;
  phone?: string;
  social?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
  };
}

export function useProfileData(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (userId && userId !== ':userId' && userId.match(/^[0-9a-fA-F-]{36}$/)) {
      getProfile();
    }
  }, [userId]);

  const getProfile = async () => {
    try {
      setLoading(true);
      if (!userId || userId === ':userId' || !userId.match(/^[0-9a-fA-F-]{36}$/)) {
        return;
      }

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

        let contactInfo: ContactInfo = {
          email: undefined,
          phone: undefined,
          social: {
            instagram: undefined,
            twitter: undefined,
            facebook: undefined
          }
        };

        if (data.contact_info && typeof data.contact_info === 'object' && !Array.isArray(data.contact_info)) {
          const contactData = data.contact_info as Record<string, any>;
          contactInfo = {
            email: contactData.email as string | undefined,
            phone: contactData.phone as string | undefined,
            social: {
              instagram: contactData.social?.instagram as string | undefined,
              twitter: contactData.social?.twitter as string | undefined,
              facebook: contactData.social?.facebook as string | undefined
            }
          };
        }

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