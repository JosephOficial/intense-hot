import { useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface CachedProfile {
  data: any;
  timestamp: number;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useProfileCache() {
  const cacheRef = useRef<Map<string, CachedProfile>>(new Map());

  const getProfile = useCallback(async (userId: string) => {
    // Check cache first
    const cached = cacheRef.current.get(userId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }

    // Fetch from database
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;

      // Update cache
      if (data) {
        cacheRef.current.set(userId, {
          data,
          timestamp: Date.now()
        });
      }

      return data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }, []);

  const clearCache = useCallback((userId?: string) => {
    if (userId) {
      cacheRef.current.delete(userId);
    } else {
      cacheRef.current.clear();
    }
  }, []);

  return { getProfile, clearCache };
}
