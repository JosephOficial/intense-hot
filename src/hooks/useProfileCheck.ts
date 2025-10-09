import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";

export function useProfileCheck() {
  const user = useUser();

  const { data: hasProfile, isLoading } = useQuery({
    queryKey: ['profile-check', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      if (error) {
        console.error('Error checking profile:', error);
        return false;
      }

      return Array.isArray(data) && data.length > 0;
    },
    enabled: !!user?.id,
    staleTime: 1000, // Check frequently to catch new profiles
    gcTime: 2000,
  });

  return { 
    hasProfile: hasProfile ?? false, 
    isLoading,
    userId: user?.id 
  };
}
