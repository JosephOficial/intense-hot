import { useState, useEffect } from "react";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { supabase } from "@/integrations/supabase/client";
import { PinLock } from "../PinLock";
import { usePinTimeout } from "@/hooks/usePinTimeout";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isPinUnlocked, markPinUnlocked, clearPinUnlock } = usePinTimeout();
  
  const [isLocked, setIsLocked] = useState(() => {
    // Verificar se ainda está no período de tempo válido
    return !isPinUnlocked();
  });
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setIsLoading(false);
      
      // Limpar timestamp ao fazer logout (mas NÃO limpar contas salvas!)
      if (event === 'SIGNED_OUT') {
        clearPinUnlock();
        setIsLocked(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [clearPinUnlock]);

  const handleUnlock = () => {
    // Salvar timestamp de desbloqueio no localStorage
    markPinUnlocked();
    setIsLocked(false);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isLocked) {
    return <PinLock onUnlock={handleUnlock} />;
  }

  return (
    <SessionContextProvider supabaseClient={supabase} initialSession={session}>
      {children}
    </SessionContextProvider>
  );
}
