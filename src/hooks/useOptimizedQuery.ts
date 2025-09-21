import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { useMemo } from 'react';

interface UseOptimizedQueryOptions<T> extends Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'> {
  queryKey: string[];
  queryFn: () => Promise<T>;
  dependencies?: any[];
}

export function useOptimizedQuery<T>({
  queryKey,
  queryFn,
  dependencies = [],
  ...options
}: UseOptimizedQueryOptions<T>) {
  // Memoize query key with dependencies to prevent unnecessary refetches
  const memoizedQueryKey = useMemo(() => {
    return [...queryKey, ...dependencies.map(dep => 
      typeof dep === 'object' ? JSON.stringify(dep) : dep
    )];
  }, [queryKey, dependencies]);

  return useQuery({
    queryKey: memoizedQueryKey,
    queryFn,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    retry: (failureCount, error: any) => {
      // Don't retry on auth errors or 404s
      if (error?.status === 401 || error?.status === 404) return false;
      return failureCount < 2;
    },
    ...options
  });
}