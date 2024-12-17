import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Profile } from "../types";

type PrivacySettings = {
  bio: "public" | "private";
  contact: "public" | "private";
  interests: "public" | "private";
};

const defaultPrivacySettings: PrivacySettings = {
  bio: "public",
  contact: "private",
  interests: "public",
};

export function useProfileData(userId: string | null) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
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
          .single();

        if (error) throw error;
        
        if (data) {
          // Transform the raw data into a properly typed Profile
          const privacySettings = data.privacy_settings as Record<string, string> || defaultPrivacySettings;
          
          const transformedProfile: Profile = {
            ...data,
            privacy_settings: {
              bio: (privacySettings.bio || defaultPrivacySettings.bio) as "public" | "private",
              contact: (privacySettings.contact || defaultPrivacySettings.contact) as "public" | "private",
              interests: (privacySettings.interests || defaultPrivacySettings.interests) as "public" | "private"
            },
            interests: Array.isArray(data.interests) ? data.interests : [],
            contact_info: data.contact_info || null,
            availability_status: data.availability_status || null,
            avatar_url: data.avatar_url || null,
            partner_avatar_url: data.partner_avatar_url || null,
            partner_name: data.partner_name || null,
            is_couple: data.is_couple || false,
            username: data.username || null,
          };

          setProfile(transformedProfile);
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

    getProfile();
  }, [userId]);

  const refreshProfile = async () => {
    if (!userId) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;

      if (data) {
        // Use the same transformation logic as above
        const privacySettings = data.privacy_settings as Record<string, string> || defaultPrivacySettings;
        
        const transformedProfile: Profile = {
          ...data,
          privacy_settings: {
            bio: (privacySettings.bio || defaultPrivacySettings.bio) as "public" | "private",
            contact: (privacySettings.contact || defaultPrivacySettings.contact) as "public" | "private",
            interests: (privacySettings.interests || defaultPrivacySettings.interests) as "public" | "private"
          },
          interests: Array.isArray(data.interests) ? data.interests : [],
          contact_info: data.contact_info || null,
          availability_status: data.availability_status || null,
          avatar_url: data.avatar_url || null,
          partner_avatar_url: data.partner_avatar_url || null,
          partner_name: data.partner_name || null,
          is_couple: data.is_couple || false,
          username: data.username || null,
        };

        setProfile(transformedProfile);
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
      toast({
        title: "Error",
        description: "Failed to refresh profile",
        variant: "destructive",
      });
    }
  };

  return { profile, loading, refreshProfile };
}