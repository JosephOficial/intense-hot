import { useState, useEffect } from "react";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { supabase } from "@/integrations/supabase/client";
import { PinLock } from "../PinLock";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLocked, setIsLocked] = useState(true);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricAuthenticated, setBiometricAuthenticated] = useState(false);
  const { authenticate, isAvailable } = useBiometricAuth();

  useEffect(() => {
    const initSession = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        
        // Se biometria estiver disponível e não autenticada ainda, solicitar
        if (isAvailable && !biometricAuthenticated) {
          const authResult = await authenticate();
          setBiometricAuthenticated(authResult);
        } else {
          setBiometricAuthenticated(true); // Skip se não disponível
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
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isAvailable, biometricAuthenticated, authenticate]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!biometricAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Autenticação Biométrica</h2>
          <p className="text-muted-foreground">Use sua impressão digital ou Face ID para acessar o app</p>
          <button 
            onClick={async () => {
              const result = await authenticate();
              setBiometricAuthenticated(result);
            }}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
          >
            Autenticar
          </button>
        </div>
      </div>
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