import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CACHE_CONFIG } from "@/lib/constants";

/**
 * Hook para prefetch estratégico de profiles
 * Útil para carregar profiles antes de serem necessários (ex: ao entrar numa sala)
 */
export function usePrefetchProfiles() {
  const queryClient = useQueryClient();

  const prefetchProfiles = useCallback(async (userIds: string[]) => {
    const uniqueIds = [...new Set(userIds)].filter(Boolean);
    
    if (uniqueIds.length === 0) return;

    await Promise.all(
      uniqueIds.map(userId =>
        queryClient.prefetchQuery({
          queryKey: ['profile', userId],
          queryFn: async () => {
            const { data, error } = await supabase
              .from('profiles')
              .select('id, user_id, username, avatar_url, full_name')
              .eq('user_id', userId)
              .maybeSingle();
            
            if (error) throw error;
            return data;
          },
          staleTime: CACHE_CONFIG.PROFILE_STALE_TIME,
        })
      )
    );
  }, [queryClient]);

  return { prefetchProfiles };
}
