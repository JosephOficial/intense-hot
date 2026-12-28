import { useState, useEffect } from "react";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { supabase } from "@/integrations/supabase/client";
import { PinLock } from "../PinLock";
import { Toaster } from "@/components/ui/toaster";
import { usePinTimeout } from "@/hooks/usePinTimeout";
import { useRecentLogins } from "@/hooks/useRecentLogins";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isPinUnlocked, markPinUnlocked, clearPinUnlock } = usePinTimeout();
  const { addRecentLogin } = useRecentLogins();
  
  const [isLocked, setIsLocked] = useState(() => {
    // Verificar se ainda está no período de tempo válido
    return !isPinUnlocked();
  });
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const recordLogin = async (userId: string) => {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("avatar_url, full_name")
          .eq("user_id", userId)
          .maybeSingle();

        addRecentLogin({
          user_id: userId,
          avatar_url: data?.avatar_url ?? null,
          full_name: data?.full_name ?? null,
        });
      } catch (error) {
        console.error('Error recording recent login:', error);
      }
    };

    const initSession = async () => {
      try {
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        if (error) {
          // Remove somente a sessão local corrompida/expirada. As contas de
          // entrada rápida continuam salvas separadamente.
          await supabase.auth.signOut({ scope: "local" });
          setSession(null);
          return;
        }
        setSession(currentSession);
        if (currentSession?.user?.id) recordLogin(currentSession.user.id);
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
      
      if (event === 'SIGNED_IN' && session?.user?.id) {
        setTimeout(() => recordLogin(session.user.id), 0);
      }

      // Limpar timestamp ao fazer logout (mas NÃO limpar contas salvas!)
      if (event === 'SIGNED_OUT') {
        clearPinUnlock();
        setIsLocked(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [clearPinUnlock, addRecentLogin]);

  const handleUnlock = () => {
    // Salvar timestamp de desbloqueio no localStorage
    markPinUnlocked();
    setIsLocked(false);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isLocked) {
    // O Toaster do app fica dentro de children, que ainda não está na tela aqui.
    return <><PinLock onUnlock={handleUnlock} /><Toaster /></>;
  }

  return (
    <SessionContextProvider supabaseClient={supabase} initialSession={session}>
      {children}
    </SessionContextProvider>
  );
}
