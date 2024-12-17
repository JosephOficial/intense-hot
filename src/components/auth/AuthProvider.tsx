import { useState, useEffect } from "react";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { supabase } from "@/integrations/supabase/client";
import { PinLock } from "../PinLock";

interface AuthProviderProps {
  children: React.ReactNode;
}

const INACTIVITY_TIMEOUT = 3 * 60 * 1000; // 3 minutes in milliseconds

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLocked, setIsLocked] = useState(true);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  // Reset activity timer
  const resetActivityTimer = () => {
    setLastActivity(Date.now());
    
    // Clear existing timeout
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Set new timeout
    const newTimeoutId = setTimeout(() => {
      setIsLocked(true);
    }, INACTIVITY_TIMEOUT);

    setTimeoutId(newTimeoutId);
  };

  // Setup activity listeners
  useEffect(() => {
    if (!isLocked) {
      // Add event listeners for user activity
      const activityEvents = ['mousedown', 'keydown', 'touchstart', 'scroll'];
      
      const handleActivity = () => {
        resetActivityTimer();
      };

      activityEvents.forEach(event => {
        document.addEventListener(event, handleActivity);
      });

      // Initial timer
      resetActivityTimer();

      // Cleanup
      return () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        activityEvents.forEach(event => {
          document.removeEventListener(event, handleActivity);
        });
      };
    }
  }, [isLocked]);

  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
      } catch (error) {
        console.error('Error getting session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isLocked) {
    return <PinLock onUnlock={() => {
      setIsLocked(false);
      resetActivityTimer();
    }} />;
  }

  return (
    <SessionContextProvider supabaseClient={supabase} initialSession={session}>
      {children}
    </SessionContextProvider>
  );
}