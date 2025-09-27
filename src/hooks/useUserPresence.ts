import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';

/**
 * Hook to manage user online/offline presence
 */
export function useUserPresence() {
  const user = useUser();

  useEffect(() => {
    if (!user) return;

    // Set user as online when hook initializes
    const setOnline = async () => {
      try {
        const { error } = await supabase.rpc('update_user_online_status', { status: 'online' });
        if (error) console.log('Error setting user online:', error);
      } catch (error) {
        console.log('Error setting user online:', error);
      }
    };

    setOnline();

    // Set user as offline when they become inactive
    let inactivityTimer: NodeJS.Timeout;

    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(async () => {
        try {
          const { error } = await supabase.rpc('update_user_online_status', { status: 'away' });
          if (error) console.log('Error setting user away:', error);
        } catch (error) {
          console.log('Error setting user away:', error);
        }
      }, 5 * 60 * 1000); // 5 minutes of inactivity
    };

    // Track user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

    const activityHandler = async () => {
      resetInactivityTimer();
      // Set user back to online if they were away
      try {
        const { error } = await supabase.rpc('update_user_online_status', { status: 'online' });
        if (error) console.log('Error setting user online:', error);
      } catch (error) {
        console.log('Error setting user online:', error);
      }
    };

    // Add event listeners
    events.forEach(event => {
      document.addEventListener(event, activityHandler, true);
    });

    // Initialize inactivity timer
    resetInactivityTimer();

    // Set user offline when page is about to unload
    const handleBeforeUnload = () => {
      // Use navigator.sendBeacon for more reliable delivery
      const data = new FormData();
      data.append('status', 'offline');
      
      try {
        // Try to send offline status synchronously
        supabase.rpc('set_user_offline').then(({ error }) => {
          if (error) console.log('Error setting user offline:', error);
        });
      } catch (error) {
        console.log('Error setting user offline:', error);
      }
    };

    // Handle page visibility changes
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        try {
          const { error } = await supabase.rpc('update_user_online_status', { status: 'away' });
          if (error) console.log('Error setting user away:', error);
        } catch (error) {
          console.log('Error setting user away:', error);
        }
      } else {
        try {
          const { error } = await supabase.rpc('update_user_online_status', { status: 'online' });
          if (error) console.log('Error setting user online:', error);
        } catch (error) {
          console.log('Error setting user online:', error);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      clearTimeout(inactivityTimer);
      
      // Remove event listeners
      events.forEach(event => {
        document.removeEventListener(event, activityHandler, true);
      });
      
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      // Set user offline
      supabase.rpc('set_user_offline').then(({ error }) => {
        if (error) console.log('Error setting user offline:', error);
      });
    };
  }, [user]);
}