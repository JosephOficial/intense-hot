import { useEffect, useMemo, useCallback } from 'react';
import { throttle } from '@/utils/performanceHelpers';

interface PerformanceMetrics {
  renderCount: number;
  lastRenderTime: number;
  averageRenderTime: number;
}

export function usePerformanceMonitor(componentName: string) {
  const metrics = useMemo<PerformanceMetrics>(() => ({
    renderCount: 0,
    lastRenderTime: 0,
    averageRenderTime: 0,
  }), []);

  // Throttled performance logging to prevent spam
  const logPerformance = useMemo(
    () => throttle((renderTime: number) => {
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Performance] ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    }, 1000),
    [componentName]
  );

  const trackRender = useCallback(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      metrics.renderCount++;
      metrics.lastRenderTime = renderTime;
      metrics.averageRenderTime = 
        (metrics.averageRenderTime * (metrics.renderCount - 1) + renderTime) / metrics.renderCount;
      
      if (renderTime > 16) { // Alert if render takes more than 16ms (60fps)
        logPerformance(renderTime);
      }
    };
  }, [metrics, logPerformance]);

  useEffect(() => {
    const cleanup = trackRender();
    return cleanup;
  });

  return {
    metrics,
    trackRender
  };
}