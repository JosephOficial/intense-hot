import { useEffect } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { PROMOTER_REDIRECT_KEY } from "@/hooks/usePromoter";

/** /p/:userId (app profile) or /s/:userId (Streamer creator page) — signed-out visitors register first. */
export function PromoterLinkRedirect({ signedIn, streamer = false }: { signedIn: boolean; streamer?: boolean }) {
  const { userId } = useParams();
  if (!userId) return <Navigate to="/" replace />;
  const target = streamer ? `/streamer/criador/${userId}` : `/perfil/${userId}`;
  if (signedIn) return <Navigate to={target} replace />;
  localStorage.setItem(PROMOTER_REDIRECT_KEY, target);
  return <Navigate to="/register" replace />;
}

/** Runs once inside the signed-in app and consumes a pending promoter redirect. */
export function PendingPromoterRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const target = localStorage.getItem(PROMOTER_REDIRECT_KEY);
    if (target && (target.startsWith("/perfil/") || target.startsWith("/streamer/criador/"))) {
      localStorage.removeItem(PROMOTER_REDIRECT_KEY);
      if (location.pathname !== target) navigate(target, { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
