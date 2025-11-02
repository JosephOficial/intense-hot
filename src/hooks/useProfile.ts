import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { CACHE_CONFIG } from "@/lib/constants";

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  // Add other profile fields as needed
}

export function useProfile() {
  const user = useUser();

  const { data: userProfile, isLoading: loading, error } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
        
      if (error) throw error;
      return data as Profile | null;
    },
    enabled: !!user?.id,
    staleTime: CACHE_CONFIG.PROFILE_STALE_TIME,
    gcTime: CACHE_CONFIG.PROFILE_GC_TIME,
    refetchOnWindowFocus: true,
  });
  
  return { 
    userProfile, 
    loading, 
    error: error ? (error as Error).message : null 
  };
}
