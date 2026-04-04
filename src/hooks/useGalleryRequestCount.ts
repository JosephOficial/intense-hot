import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";

export function useGalleryRequestCount() {
  const user = useUser();

  return useQuery({
    queryKey: ['gallery-request-count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;

      // Get own profile id
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!profile) return 0;

      // Get last seen timestamp
      const lastSeen = localStorage.getItem('gallery_requests_seen_at');

      let query = supabase
        .from('private_gallery_requests')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profile.id)
        .eq('status', 'pending');

      if (lastSeen) {
        query = query.gt('created_at', lastSeen);
      }

      const { count, error } = await query;
      if (error) return 0;
      return count || 0;
    },
    enabled: !!user?.id,
    staleTime: 15000,
    refetchInterval: 30000,
  });
}
