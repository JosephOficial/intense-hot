
import { Navigate, Route, Routes } from "react-router-dom";
import { useSession } from '@supabase/auth-helpers-react';
import Index from "@/pages/Index";
import Rooms from "@/pages/Rooms";
import Chat from "@/pages/Chat";
import Profile from "@/pages/Profile";
import Login from "@/pages/Login";
import Referrals from "@/pages/Referrals";
import SwingHouses from "@/pages/SwingHouses";
import Parties from "@/pages/Parties";
import { UserProfile } from "../profile/UserProfile";
import { DirectChat } from "../chat/DirectChat";
import { DirectMessagesList } from "../chat/DirectMessagesList";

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
        path="/chat" 
        element={session ? <DirectMessagesList /> : <Navigate to="/login" />} 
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
        path="/referrals" 
        element={session ? <Referrals /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/casas-de-swing" 
        element={session ? <SwingHouses /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/swing-houses/:houseId" 
        element={session ? <SwingHouses /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/festas" 
        element={session ? <Parties /> : <Navigate to="/login" />} 
      />
      <Route 
        path="/login" 
        element={!session ? <Login /> : <Navigate to="/" />} 
      />
    </Routes>
  );
}
