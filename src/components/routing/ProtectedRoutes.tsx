
import { Routes, Route, Navigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { lazy } from "react";
import { LazyPageLoader } from "../common/LazyPageLoader";

// Lazy load pages for better performance
const Index = lazy(() => import("@/pages/Index"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const PinReset = lazy(() => import("@/pages/PinReset"));
const Profile = lazy(() => import("@/pages/Profile"));
const Rooms = lazy(() => import("@/pages/Rooms"));
const Chat = lazy(() => import("@/pages/Chat"));
const Parties = lazy(() => import("@/pages/Parties"));
const Referrals = lazy(() => import("@/pages/Referrals"));
const DirectMessages = lazy(() => import("@/pages/DirectMessages"));
const DirectChat = lazy(() => import("@/components/chat/DirectChat").then(module => ({ default: module.DirectChat })));
const MyRooms = lazy(() => import("@/pages/MyRooms"));
const MyGroups = lazy(() => import("@/pages/MyGroups"));
const SwingHouses = lazy(() => import("@/pages/SwingHouses")); // Adicionada a importação correta

export function ProtectedRoutes() {
  const user = useUser();

  if (!user) {
    return (
      <LazyPageLoader>
        <Routes>
        <Route path="/redefinir-pin" element={<PinReset />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </LazyPageLoader>
    );
  }

  return (
    <LazyPageLoader>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/my-rooms" element={<MyRooms />} />
        <Route path="/my-groups" element={<MyGroups />} />
        <Route path="/chat" element={<DirectMessages />} />
        <Route path="/chat/:roomId/:groupId" element={<Chat />} />
        <Route path="/chat/room/:roomId" element={<Chat />} />
        <Route path="/direct/:userId" element={<DirectChat />} />
        <Route path="/swing-houses" element={<SwingHouses />} />
        <Route path="/parties" element={<Parties />} />
        <Route path="/referrals" element={<Referrals />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LazyPageLoader>
  );
}
