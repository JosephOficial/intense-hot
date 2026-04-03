import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";

export function useProfileVisitors(profileId: string | undefined) {
  return useQuery({
    queryKey: ['profile-visitors', profileId],
    queryFn: async () => {
      if (!profileId) return { count: 0 };
      const { count, error } = await supabase
        .from('profile_visitors')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId);
      if (error) throw error;
      return { count: count || 0 };
    },
    enabled: !!profileId,
    staleTime: 30000,
  });
}

export function useProfileFavorites(profileId: string | undefined) {
  const user = useUser();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['profile-favorites', profileId],
    queryFn: async () => {
      if (!profileId) return { count: 0, isFavorited: false };
      const { count, error } = await supabase
        .from('profile_favorites')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId);
      if (error) throw error;

      let isFavorited = false;
      if (user?.id) {
        const { data: fav } = await supabase
          .from('profile_favorites')
          .select('id')
          .eq('profile_id', profileId)
          .eq('user_id', user.id)
          .maybeSingle();
        isFavorited = !!fav;
      }
      return { count: count || 0, isFavorited };
    },
    enabled: !!profileId,
    staleTime: 10000,
  });

  const toggleFavorite = useMutation({
    mutationFn: async () => {
      if (!user?.id || !profileId) throw new Error('Not authenticated');
      if (data?.isFavorited) {
        const { error } = await supabase
          .from('profile_favorites')
          .delete()
          .eq('profile_id', profileId)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('profile_favorites')
          .insert({ profile_id: profileId, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile-favorites', profileId] });
    },
  });

  return { 
    count: data?.count || 0, 
    isFavorited: data?.isFavorited || false, 
    toggleFavorite: toggleFavorite.mutate 
  };
}

export function useProfileLikes(profileId: string | undefined) {
  const user = useUser();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['profile-likes', profileId],
    queryFn: async () => {
      if (!profileId) return { likes: 0, dislikes: 0, userLike: null as boolean | null };
      
      const { data: allLikes, error } = await supabase
        .from('profile_likes')
        .select('is_like, user_id')
        .eq('profile_id', profileId);
      if (error) throw error;

      const likes = (allLikes || []).filter(l => l.is_like).length;
      const dislikes = (allLikes || []).filter(l => !l.is_like).length;
      const userEntry = user?.id ? (allLikes || []).find(l => l.user_id === user.id) : null;
      
      return { likes, dislikes, userLike: userEntry ? userEntry.is_like : null };
    },
    enabled: !!profileId,
    staleTime: 10000,
  });

  const setLike = useMutation({
    mutationFn: async (isLike: boolean) => {
      if (!user?.id || !profileId) throw new Error('Not authenticated');
      
      if (data?.userLike === isLike) {
        // Remove the like/dislike
        await supabase
          .from('profile_likes')
          .delete()
          .eq('profile_id', profileId)
          .eq('user_id', user.id);
      } else if (data?.userLike !== null && data?.userLike !== undefined) {
        // Update existing
        await supabase
          .from('profile_likes')
          .update({ is_like: isLike })
          .eq('profile_id', profileId)
          .eq('user_id', user.id);
      } else {
        // Insert new
        await supabase
          .from('profile_likes')
          .insert({ profile_id: profileId, user_id: user.id, is_like: isLike });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile-likes', profileId] });
    },
  });

  return {
    likes: data?.likes || 0,
    dislikes: data?.dislikes || 0,
    userLike: data?.userLike ?? null,
    setLike: setLike.mutate,
  };
}

export function useRegisterVisit(profileId: string | undefined, visitorId: string | undefined) {
  return useQuery({
    queryKey: ['register-visit', profileId, visitorId],
    queryFn: async () => {
      if (!profileId || !visitorId) return null;
      // Don't register visit to own profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('id', profileId)
        .maybeSingle();
      if (profile?.user_id === visitorId) return null;

      await supabase
        .from('profile_visitors')
        .upsert(
          { profile_id: profileId, visitor_id: visitorId },
          { onConflict: 'profile_id,visitor_id' }
        );
      return true;
    },
    enabled: !!profileId && !!visitorId,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
