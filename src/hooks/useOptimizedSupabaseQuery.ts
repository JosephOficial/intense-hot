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

// Specialized hook for user count queries
export function useOptimizedUserCounts() {
  const [totalUsers, setTotalUsers] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(0);

  const { data: totalUsersData, loading: loadingTotal } = useOptimizedSupabaseQuery(
    'total-users',
    async () => {
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      return count || 0;
    },
    { cacheTtl: 2 * 60 * 1000 } // Cache for 2 minutes
  );

  useEffect(() => {
    if (totalUsersData !== null) {
      setTotalUsers(totalUsersData);
    }
  }, [totalUsersData]);

  useEffect(() => {
    const channel = supabase.channel('online_users_optimized')
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnlineUsers(Object.keys(state).length);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  return {
    totalUsers,
    onlineUsers,
    loading: loadingTotal
  };
}