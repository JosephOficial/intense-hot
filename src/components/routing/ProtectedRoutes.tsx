
import { Routes, Route, Navigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { lazy } from "react";
import { LazyPageLoader } from "../common/LazyPageLoader";
import { useProfileCheck } from "@/hooks/useProfileCheck";
import { LoadingSpinner } from "../common/LoadingSpinner";

// Lazy load pages for better performance
const Index = lazy(() => import("@/pages/Index"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));
const Profile = lazy(() => import("@/pages/Profile"));
const Rooms = lazy(() => import("@/pages/Rooms"));
const Chat = lazy(() => import("@/pages/Chat"));
const Parties = lazy(() => import("@/pages/Parties"));
const Referrals = lazy(() => import("@/pages/Referrals"));
const DirectMessages = lazy(() => import("@/pages/DirectMessages"));
const DirectChat = lazy(() => import("@/components/chat/DirectChat").then(module => ({ default: module.DirectChat })));
const GroupChat = lazy(() => import("@/pages/GroupChat"));
const SwingHouses = lazy(() => import("@/pages/SwingHouses"));
const Divulgacoes = lazy(() => import("@/pages/Divulgacoes"));
const DivulgueAqui = lazy(() => import("@/pages/DivulgueAqui"));
const CreatorContent = lazy(() => import("@/pages/CreatorContent"));
const Balance = lazy(() => import("@/pages/Balance"));
const Withdraw = lazy(() => import("@/pages/Withdraw"));
const EditDivulgacao = lazy(() => import("@/pages/EditDivulgacao"));
const Store = lazy(() => import("@/pages/Store"));
const Perfil = lazy(() => import("@/components/profile/UserProfile").then(module => ({ default: module.UserProfile })));
const Payment = lazy(() => import("@/pages/Payment"));


export function ProtectedRoutes() {
  const user = useUser();
  const { hasProfile, isLoading } = useProfileCheck();

  // Not authenticated - show login/register only
  if (!user) {
    return (
      <LazyPageLoader>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </LazyPageLoader>
    );
  }

  // Authenticated but checking profile
  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Authenticated but no profile - allow only register and payment pages
  if (!hasProfile) {
    return (
      <LazyPageLoader>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      </LazyPageLoader>
    );
  }

  // Authenticated with profile - full access
  return (
    <LazyPageLoader>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/perfil/:userId" element={<Perfil />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/chat" element={<DirectMessages />} />
        <Route path="/chat/:roomId/:groupId" element={<Chat />} />
        <Route path="/chat/direct/:userId" element={<DirectChat />} />
        <Route path="/chat/group/:groupId" element={<GroupChat />} />
        <Route path="/direct/:userId" element={<DirectChat />} />
        <Route path="/swing-houses" element={<SwingHouses />} />
        <Route path="/casas-de-swing" element={<SwingHouses />} />
        <Route path="/divulgacoes" element={<Divulgacoes />} />
        <Route path="/divulgue-aqui" element={<DivulgueAqui />} />
        <Route path="/creator/:creatorId" element={<CreatorContent />} />
        <Route path="/parties" element={<Parties />} />
        <Route path="/salas" element={<Parties />} />
        <Route path="/referrals" element={<Referrals />} />
        <Route path="/balance" element={<Balance />} />
        <Route path="/withdraw" element={<Withdraw />} />
        <Route path="/edit-divulgacao" element={<EditDivulgacao />} />
        <Route path="/loja" element={<Store />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LazyPageLoader>
  );
}
