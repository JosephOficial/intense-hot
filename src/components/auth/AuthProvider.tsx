import { useState, useEffect } from "react";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { supabase } from "@/integrations/supabase/client";
import { PinLock } from "../PinLock";
import { BiometricAuth } from "../BiometricAuth";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLocked, setIsLocked] = useState(true);
  const [needsBiometric, setNeedsBiometric] = useState(false);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        
        // Check if biometric setup is needed
        if (currentSession?.user) {
          const { data: biometricSettings } = await supabase
            .from('user_biometric_settings')
            .select('biometric_enabled')
            .eq('user_id', currentSession.user.id)
            .single();
            
          if (!biometricSettings?.biometric_enabled) {
            setNeedsBiometric(true);
          }
        }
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
      
      if (session?.user) {
        const { data: biometricSettings } = await supabase
          .from('user_biometric_settings')
          .select('biometric_enabled')
          .eq('user_id', session.user.id)
          .single();
          
        if (!biometricSettings?.biometric_enabled) {
          setNeedsBiometric(true);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (needsBiometric && session) {
    return (
      <BiometricAuth 
        onSuccess={() => setNeedsBiometric(false)}
        onSkip={() => setNeedsBiometric(false)}
      />
    );
  }

  if (isLocked) {
    return <PinLock onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <SessionContextProvider supabaseClient={supabase} initialSession={session}>
      {children}
    </SessionContextProvider>
  );
}