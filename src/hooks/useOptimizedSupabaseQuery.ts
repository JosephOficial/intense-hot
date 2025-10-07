import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface QueryCache {
  [key: string]: {
    data: any;
    timestamp: number;
    ttl: number;
  };
}

const queryCache: QueryCache = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes default

interface UseOptimizedSupabaseQueryOptions {
  cacheTtl?: number;
  enableCache?: boolean;
  refetchOnWindowFocus?: boolean;
}

export function useOptimizedSupabaseQuery<T>(
  queryKey: string,
  queryFn: () => Promise<T>,
  options: UseOptimizedSupabaseQueryOptions = {}
) {
  const {
    cacheTtl = CACHE_TTL,
    enableCache = true,
    refetchOnWindowFocus = false
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const getCachedData = useCallback((key: string) => {
    if (!enableCache) return null;
    
    const cached = queryCache[key];
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  }, [enableCache]);

  const setCachedData = useCallback((key: string, data: any, ttl: number) => {
    if (!enableCache) return;
    
    queryCache[key] = {
      data,
      timestamp: Date.now(),
      ttl
    };
  }, [enableCache]);

  const executeQuery = useCallback(async () => {
    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      // Check cache first
      const cachedData = getCachedData(queryKey);
      if (cachedData) {
        setData(cachedData);
        setLoading(false);
        return;
      }

      // Execute query
      const result = await queryFn();
      
      // Only update if request wasn't aborted
      if (!abortControllerRef.current?.signal.aborted) {
        setData(result);
        setCachedData(queryKey, result, cacheTtl);
        setLoading(false);
      }
    } catch (err) {
      if (!abortControllerRef.current?.signal.aborted) {
        setError(err as Error);
        setLoading(false);
      }
    }
  }, [queryKey, queryFn, getCachedData, setCachedData, cacheTtl]);

  const refetch = useCallback(() => {
    executeQuery();
  }, [executeQuery]);

  const invalidateCache = useCallback(() => {
    if (queryCache[queryKey]) {
      delete queryCache[queryKey];
    }
  }, [queryKey]);

  useEffect(() => {
    executeQuery();

    // Cleanup on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [executeQuery]);

  useEffect(() => {
    if (!refetchOnWindowFocus) return;

    const handleFocus = () => {
      refetch();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refetch, refetchOnWindowFocus]);

  return {
    data,
    loading,
    error,
    refetch,
    invalidateCache
  };
}

// Specialized hook for user count queries with real-time tracking
export function useOptimizedUserCounts() {
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);
  const [loading, setLoading] = useState(true);

  // Set current user as online when component mounts
  useEffect(() => {
    const setUserOnline = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return; // Don't try to update if not authenticated
        
        const { error } = await supabase.rpc('update_user_online_status', { status: 'online' });
        if (error && error.code !== 'PGRST116') console.log('Could not set user online:', error);
      } catch (error) {
        console.log('Could not set user online:', error);
      }
    };

    setUserOnline();

    // Set user offline when page unloads
    const handleBeforeUnload = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        
        const { error } = await supabase.rpc('set_user_offline');
        if (error && error.code !== 'PGRST116') console.log('Could not set user offline:', error);
      } catch (error) {
        console.log('Could not set user offline:', error);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // Set user offline when component unmounts
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return;
        supabase.rpc('set_user_offline').then(({ error }) => {
          if (error && error.code !== 'PGRST116') console.log('Could not set user offline:', error);
        });
      });
    };
  }, []);

  // Fetch initial counts and set up real-time updates
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        
        // Check if user is authenticated first
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }
        
        const { data, error } = await supabase.rpc('get_app_user_counts');
        
        if (error) {
          if (error.code !== 'PGRST116') {
            console.error('Error fetching user counts:', error);
          }
          setLoading(false);
          return;
        }

        if (data && data.length > 0) {
          const counts = data[0];
          setTotalUsers(Number(counts.total_users) || 0);
          setOnlineUsers(Number(counts.online_users) || 0);
        }
      } catch (error) {
        console.error('Error in fetchCounts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();

    // Set up real-time subscription for profile changes
    const channel = supabase
      .channel('user_counts_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        () => {
          // Refetch counts when profiles change
          fetchCounts();
        }
      )
      .subscribe();

    // Refresh counts every 30 seconds
    const interval = setInterval(fetchCounts, 30000);

    return () => {
      channel.unsubscribe();
      clearInterval(interval);
    };
  }, []);

  return {
    totalUsers,
    onlineUsers,
    loading
  };
}