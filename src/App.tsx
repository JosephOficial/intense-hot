import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { PinLock } from "./components/PinLock";
import { ProfileSetup } from "./components/ProfileSetup";
import Index from "./pages/Index";
import Rooms from "./pages/Rooms";
import Chat from "./pages/Chat";
import { supabase } from "./integrations/supabase/client";

const queryClient = new QueryClient();

const App = () => {
  const [isLocked, setIsLocked] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        checkProfile(session.user.id);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        checkProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select()
      .eq("user_id", userId)
      .single();
    setHasProfile(!!data);
  };

  if (isLocked) {
    return <PinLock onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                session && !hasProfile ? (
                  <Navigate to="/complete-profile" replace />
                ) : (
                  <Index />
                )
              }
            />
            <Route
              path="/complete-profile"
              element={
                session && !hasProfile ? (
                  <ProfileSetup />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="/salas" element={<Rooms />} />
            <Route path="/chat/:roomId/:groupId" element={<Chat />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;