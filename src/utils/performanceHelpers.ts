// Performance utility functions

/**
 * Debounce function to limit the rate at which a function can fire
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function to limit function calls to at most once per specified time
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Lazy load component with error boundary
 */
export function lazyLoadWithRetry<T extends React.ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retries = 3
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: Error | null = null;
    
    for (let i = 0; i <= retries; i++) {
      try {
        return await componentImport();
      } catch (error) {
        lastError = error as Error;
        
        if (i === retries) {
          throw lastError;
        }
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
    
    throw lastError;
  });
}

/**
 * Create a stable object reference that only changes when content changes
 */
export function useStableObject<T extends Record<string, any>>(obj: T): T {
  const prevRef = React.useRef<T>(obj);
  const isEqual = React.useMemo(() => {
    const keys1 = Object.keys(obj);
    const keys2 = Object.keys(prevRef.current);
    
    if (keys1.length !== keys2.length) return false;
    
    return keys1.every(key => obj[key] === prevRef.current[key]);
  }, [obj]);
  
  if (!isEqual) {
    prevRef.current = obj;
  }
  
  return prevRef.current;
}

// Add React import
import * as React from 'react';