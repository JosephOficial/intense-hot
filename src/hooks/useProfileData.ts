import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CACHE_CONFIG } from "@/lib/constants";

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  avatar_url: string | null;
  full_name: string;
}

/**
 * Hook unificado para buscar profile de um usuário
 * Substitui o useProfileCache e cache manual do ChatService
 */
export function useProfileData(userId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      if (!userId) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, user_id, username, avatar_url, full_name')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) throw error;
      return data as Profile | null;
    },
    enabled: !!userId && enabled,
    staleTime: CACHE_CONFIG.PROFILE_STALE_TIME,
    gcTime: CACHE_CONFIG.PROFILE_GC_TIME,
  });
}

/**
 * Hook para buscar múltiplos profiles de uma vez (batch)
 * Útil para carregar profiles de vários usuários em um chat
 */
export function useBatchProfiles(userIds: string[]) {
  return useQuery({
    queryKey: ['profiles', 'batch', [...userIds].sort()],
    queryFn: async () => {
      if (userIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, user_id, username, avatar_url, full_name')
        .in('user_id', userIds);
      
      if (error) throw error;
      
      // Retorna um mapa userId -> profile para fácil acesso
      return (data || []).reduce((acc, profile) => {
        acc[profile.user_id] = profile;
        return acc;
      }, {} as Record<string, Profile>);
    },
    enabled: userIds.length > 0,
    staleTime: CACHE_CONFIG.PROFILE_STALE_TIME,
    gcTime: CACHE_CONFIG.PROFILE_GC_TIME,
  });
}

/**
 * Helper para invalidar cache de profile
 */
export function useInvalidateProfile() {
  const queryClient = useQueryClient();
  
  return (userId: string) => {
    queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    queryClient.invalidateQueries({ queryKey: ['profiles', 'batch'] });
  };
}
