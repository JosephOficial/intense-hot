import { useState, useEffect } from "react";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { supabase } from "@/integrations/supabase/client";
import { PinLock } from "../PinLock";
import { useNavigate } from "react-router-dom";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();
  const [isLocked, setIsLocked] = useState(() => {
    // Verificar se já está desbloqueado no sessionStorage
    return sessionStorage.getItem('pinUnlocked') !== 'true';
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
      
      // Limpar sessionStorage ao fazer logout
      if (event === 'SIGNED_OUT') {
        sessionStorage.removeItem('pinUnlocked');
        sessionStorage.removeItem('savedRoute');
        setIsLocked(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleUnlock = () => {
    // Salvar estado desbloqueado no sessionStorage
    sessionStorage.setItem('pinUnlocked', 'true');
    setIsLocked(false);
    
    // Restaurar rota salva, se houver
    const savedRoute = sessionStorage.getItem('savedRoute');
    if (savedRoute && savedRoute !== '/login') {
      sessionStorage.removeItem('savedRoute');
      navigate(savedRoute);
    }
  };

  useEffect(() => {
    // Salvar a rota atual quando o componente montar (se estiver bloqueado)
    if (isLocked && window.location.pathname !== '/login') {
      sessionStorage.setItem('savedRoute', window.location.pathname);
    }
  }, [isLocked]);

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