import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SessionContextProvider } from '@supabase/auth-helpers-react';
import { PinLock } from "./components/PinLock";
import Index from "./pages/Index";
import Register from "./pages/Register";
import Rooms from "./pages/Rooms";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import { supabase } from "./integrations/supabase/client";
import { UserProfile } from "./components/profile/UserProfile";
import { DirectChat } from "./components/chat/DirectChat";

const queryClient = new QueryClient();

const App = () => {
  const [isLocked, setIsLocked] = useState(true);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize session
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

    // Set up auth state listener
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
    return <PinLock onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <SessionContextProvider supabaseClient={supabase} initialSession={session}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route 
                path="/" 
                element={session ? <Index /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/salas" 
                element={session ? <Rooms /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/chat/:roomId/:groupId" 
                element={session ? <Chat /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/chat/direct/:userId" 
                element={session ? <DirectChat /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/perfil" 
                element={session ? <Profile /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/perfil/:userId" 
                element={session ? <UserProfile /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/registro" 
                element={session ? <Register /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/login" 
                element={!session ? <Login /> : <Navigate to="/" />} 
              />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </SessionContextProvider>
  );
};

export default App;