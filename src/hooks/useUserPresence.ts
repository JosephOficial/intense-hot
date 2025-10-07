import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';

/**
 * Hook to manage user online/offline presence with optimized throttling
 */
export function useUserPresence() {
  const user = useUser();
  const lastUpdateRef = useRef<number>(0);
  const statusRef = useRef<'online' | 'away'>('online');

  useEffect(() => {
    if (!user) return;

    // Throttled update function - only updates every 30 seconds
    const throttledUpdate = async (status: 'online' | 'away') => {
      const now = Date.now();
      const timeSinceLastUpdate = now - lastUpdateRef.current;
      
      // Only update if status changed OR 30 seconds have passed
      if (statusRef.current !== status || timeSinceLastUpdate > 30000) {
        try {
          const { error } = await supabase.rpc('update_user_online_status', { status });
          if (!error || error.code === 'PGRST116') {
            lastUpdateRef.current = now;
            statusRef.current = status;
          }
        } catch (error) {
          // Silent fail - user might not have profile yet
        }
      }
    };

    // Set user as online when hook initializes
    throttledUpdate('online');

    // Set user as offline when they become inactive
    let inactivityTimer: NodeJS.Timeout;
    let activityThrottleTimer: NodeJS.Timeout | null = null;

    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        throttledUpdate('away');
      }, 5 * 60 * 1000); // 5 minutes of inactivity
    };

    // Throttled activity handler - only updates at most once per 30 seconds
    const activityHandler = () => {
      resetInactivityTimer();
      
      // Only update if we're currently away or haven't updated in 30 seconds
      if (statusRef.current === 'away' && !activityThrottleTimer) {
        activityThrottleTimer = setTimeout(() => {
          throttledUpdate('online');
          activityThrottleTimer = null;
        }, 1000); // 1 second debounce
      }
    };

    // Track user activity with passive listeners for better performance
    const events = ['mousedown', 'keypress', 'touchstart'];

    events.forEach(event => {
      document.addEventListener(event, activityHandler, { passive: true });
    });

    // Initialize inactivity timer
    resetInactivityTimer();

    // Set user offline when page is about to unload
    const handleBeforeUnload = () => {
      try {
        supabase.rpc('set_user_offline');
      } catch (error) {
        // Silent fail
      }
    };

    // Handle page visibility changes with throttling
    const handleVisibilityChange = () => {
      if (document.hidden) {
        throttledUpdate('away');
      } else {
        throttledUpdate('online');
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      clearTimeout(inactivityTimer);
      if (activityThrottleTimer) clearTimeout(activityThrottleTimer);
      
      // Remove event listeners
      events.forEach(event => {
        document.removeEventListener(event, activityHandler);
      });
      
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      // Set user offline
      supabase.rpc('set_user_offline');
    };
  }, [user]);
}