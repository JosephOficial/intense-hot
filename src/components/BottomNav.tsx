import { Home, MessageSquare, User, MessageCircle, Tv, Dices } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { memo, useState, useEffect, useCallback } from "react";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";

const TvRoletaIcon = memo(function TvRoletaIcon({ isActive }: { isActive: boolean }) {
  const [showRoleta, setShowRoleta] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowRoleta(prev => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-4 w-4 overflow-hidden">
      <div
        className="absolute inset-0 flex items-center justify-center transition-all duration-500"
        style={{
          opacity: showRoleta ? 0 : 1,
          transform: showRoleta ? 'rotateY(90deg) scale(0.8)' : 'rotateY(0deg) scale(1)',
        }}
      >
        <Tv size={15} />
      </div>
      <div
        className="absolute inset-0 flex items-center justify-center transition-all duration-500"
        style={{
          opacity: showRoleta ? 1 : 0,
          transform: showRoleta ? 'rotateY(0deg) scale(1)' : 'rotateY(-90deg) scale(0.8)',
        }}
      >
        <Dices size={15} />
      </div>
    </div>
  );
});

export const BottomNav = memo(function BottomNav() {
  const location = useLocation();
  const unreadCount = useUnreadMessages();
  const isTvOrSorte = location.pathname === "/tv" || location.pathname === "/sorte";

  const [tvSorteTarget, setTvSorteTarget] = useState("/tv");

  useEffect(() => {
    const interval = setInterval(() => {
      setTvSorteTarget(prev => prev === "/tv" ? "/sorte" : "/tv");
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-2">
      <div className="flex items-center gap-0 rounded-full bg-dark-lighter/95 backdrop-blur-xl py-0.5 px-1 shadow-[0_-2px_20px_rgba(0,0,0,0.3)] border border-white/5">
        <Link to="/" className={`bottom-nav-item ${location.pathname === "/" ? "active" : ""}`}>
          <Home size={15} />
          <span className="text-[7px] leading-none">Início</span>
        </Link>
        <Link to="/rooms" className={`bottom-nav-item ${location.pathname.startsWith("/rooms") ? "active" : ""}`}>
          <MessageSquare size={15} />
          <span className="text-[7px]">Salas</span>
        </Link>
        <Link to="/chat" className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}>
          <div className="relative">
            <MessageCircle size={15} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-primary text-[6px] text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[7px]">Chat</span>
        </Link>
        <Link to={tvSorteTarget} className={`bottom-nav-item ${isTvOrSorte ? "active" : ""}`}>
          <TvRoletaIcon isActive={isTvOrSorte} />
          <span className="text-[7px]">{tvSorteTarget === "/tv" ? "TV" : "Giro"}</span>
        </Link>
        <Link to="/profile" className={`bottom-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
          <User size={15} />
          <span className="text-[7px]">Perfil</span>
        </Link>
      </div>
    </nav>
  );
});