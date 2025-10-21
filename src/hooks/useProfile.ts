import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";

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
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
  
  return { 
    userProfile, 
    loading, 
    error: error ? (error as Error).message : null 
  };
}
