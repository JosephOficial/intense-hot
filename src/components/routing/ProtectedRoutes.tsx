
import { Routes, Route, Navigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { lazy } from "react";
import { LazyPageLoader } from "../common/LazyPageLoader";
import { useProfileCheck } from "@/hooks/useProfileCheck";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { PromoterLinkRedirect, PendingPromoterRedirect } from "./PromoterLinkRedirect";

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
const SwingHouse = lazy(() => import("@/pages/SwingHouse"));
const Explorar = lazy(() => import("@/pages/Explorar"));
const Store = lazy(() => import("@/pages/Store"));
const PepperShop = lazy(() => import("@/pages/PepperShop"));
const Perfil = lazy(() => import("@/components/profile/UserProfile").then(module => ({ default: module.UserProfile })));
const Payment = lazy(() => import("@/pages/Payment"));
const SubscriptionPlans = lazy(() => import("@/pages/SubscriptionPlans"));
const Balance = lazy(() => import("@/pages/Balance"));
const Sorte = lazy(() => import("@/pages/Sorte"));
const TV = lazy(() => import("@/pages/TV"));
const Match = lazy(() => import("@/pages/Match"));
const PrivateGalleryManage = lazy(() => import("@/pages/PrivateGalleryManage"));
const PrivateGalleryView = lazy(() => import("@/pages/PrivateGalleryView"));
const Radar = lazy(() => import("@/pages/Radar"));
const Shops = lazy(() => import("@/pages/Shops"));
const Parceiros = lazy(() => import("@/pages/Parceiros"));
const Live = lazy(() => import("@/pages/Live"));
const Streamer = lazy(() => import("@/pages/Streamer"));
const StreamerVideoPage = lazy(() => import("@/pages/StreamerVideo"));
const StreamerCreator = lazy(() => import("@/pages/StreamerCreator"));
const StreamerMine = lazy(() => import("@/pages/StreamerMine"));
const StreamerAdmin = lazy(() => import("@/pages/StreamerAdmin"));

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
          <Route path="/p/:userId" element={<PromoterLinkRedirect signedIn={false} />} />
          <Route path="/s/:userId" element={<PromoterLinkRedirect signedIn={false} streamer />} />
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
          <Route path="/p/:userId" element={<PromoterLinkRedirect signedIn={false} />} />
          <Route path="/s/:userId" element={<PromoterLinkRedirect signedIn={false} streamer />} />
          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      </LazyPageLoader>
    );
  }

  // Authenticated with profile - full access
  return (
    <LazyPageLoader>
      <PendingPromoterRedirect />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/p/:userId" element={<PromoterLinkRedirect signedIn />} />
        <Route path="/s/:userId" element={<PromoterLinkRedirect signedIn streamer />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/perfil/:userId" element={<Perfil />} />
        <Route path="/planos" element={<SubscriptionPlans />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/chat" element={<DirectMessages />} />
        <Route path="/chat/:roomId/:groupId" element={<Chat />} />
        <Route 
          path="/chat/direct/:userId" 
          element={
            <DirectChat key={window.location.pathname} />
          } 
        />
        <Route path="/chat/group/:groupId" element={<GroupChat />} />
        <Route 
          path="/direct/:userId" 
          element={
            <DirectChat key={window.location.pathname} />
          } 
        />
        <Route path="/swing-houses" element={<SwingHouses />} />
        <Route path="/swing-houses/:houseId" element={<SwingHouse />} />
        <Route path="/casas-de-swing" element={<SwingHouses />} />
        <Route path="/explorar" element={<Explorar />} />
        <Route path="/parties" element={<Parties />} />
        <Route path="/salas" element={<Parties />} />
        <Route path="/referrals" element={<Referrals />} />
        <Route path="/loja" element={<Store />} />
        <Route path="/pimentas" element={<PepperShop />} />
        <Route path="/balance" element={<Balance />} />
        <Route path="/sorte" element={<Sorte />} />
        <Route path="/tv" element={<TV />} />
        <Route path="/match" element={<Match />} />
        <Route path="/galeria-privada" element={<PrivateGalleryManage />} />
        <Route path="/galeria-privada/:userId" element={<PrivateGalleryView />} />
        <Route path="/radar" element={<Radar />} />
        <Route path="/lojinhas" element={<Shops />} />
        <Route path="/parceiros" element={<Parceiros />} />
        <Route path="/live/:userId" element={<Live />} />
        <Route path="/streamer" element={<Streamer />} />
        <Route path="/streamer/video/:id" element={<StreamerVideoPage />} />
        <Route path="/streamer/criador/:id" element={<StreamerCreator />} />
        <Route path="/streamer/minha" element={<StreamerMine />} />
        <Route path="/streamer/admin" element={<StreamerAdmin />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LazyPageLoader>
  );
}
