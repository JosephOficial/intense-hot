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
        .maybeSingle();

      // Handle multiple profiles error - block registration
      if (error?.code === 'PGRST116') {
        console.error('Multiple profiles detected for user:', user.id);
        return true; // Return true to prevent new registration
      }

      if (error) {
        console.error('Error checking profile:', error);
        return false;
      }

      return !!data;
    },
    enabled: !!user?.id,
    staleTime: 5000,
    gcTime: 10000,
  });

  return { 
    hasProfile: hasProfile ?? false, 
    isLoading,
    userId: user?.id 
  };
}
