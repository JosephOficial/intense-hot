import { useEffect } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { PROMOTER_REDIRECT_KEY } from "@/hooks/usePromoter";

/** /p/:userId — signed-out visitors register first, then land on that profile. */
export function PromoterLinkRedirect({ signedIn }: { signedIn: boolean }) {
  const { userId } = useParams();
  if (!userId) return <Navigate to="/" replace />;
  if (signedIn) return <Navigate to={`/perfil/${userId}`} replace />;
  localStorage.setItem(PROMOTER_REDIRECT_KEY, `/perfil/${userId}`);
  return <Navigate to="/register" replace />;
}

/** Runs once inside the signed-in app and consumes a pending promoter redirect. */
export function PendingPromoterRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const target = localStorage.getItem(PROMOTER_REDIRECT_KEY);
    if (target && target.startsWith("/perfil/")) {
      localStorage.removeItem(PROMOTER_REDIRECT_KEY);
      if (location.pathname !== target) navigate(target, { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
