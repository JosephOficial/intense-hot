import { Navigate, Route, Routes } from "react-router-dom";
import { useSession } from '@supabase/auth-helpers-react';
import Index from "@/pages/Index";
import Rooms from "@/pages/Rooms";
import Chat from "@/pages/Chat";
import Profile from "@/pages/Profile";
import Status from "@/pages/Status";
import Login from "@/pages/Login";
import { UserProfile } from "../profile/UserProfile";

export function ProtectedRoutes() {
  const session = useSession();

  return (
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
        path="/status" 
        element={session ? <Status /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/chat/:roomId/:groupId" 
        element={session ? <Chat /> : <Navigate to="/login" />} 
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
        path="/login" 
        element={!session ? <Login /> : <Navigate to="/" />} 
      />
    </Routes>
  );
}