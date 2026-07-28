import { Home, MessageSquare, User, MessageCircle, Tv, Dices, ImageIcon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { memo, useState, useEffect } from "react";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useGalleryRequestCount } from "@/hooks/useGalleryRequestCount";
import logoAba from "@/assets/logo-aba.png.asset.json";

const TvRoletaIcon = memo(function TvRoletaIcon({ isActive }: { isActive: boolean }) {
  const [showRoleta, setShowRoleta] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowRoleta(prev => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-5 w-5 overflow-hidden">
      <div
        className="absolute inset-0 flex items-center justify-center transition-all duration-500"
        style={{
          opacity: showRoleta ? 0 : 1,
          transform: showRoleta ? 'rotateY(90deg) scale(0.8)' : 'rotateY(0deg) scale(1)',
        }}
      >
        <Tv size={17} />
      </div>
      <div
        className="absolute inset-0 flex items-center justify-center transition-all duration-500"
        style={{
          opacity: showRoleta ? 1 : 0,
          transform: showRoleta ? 'rotateY(0deg) scale(1)' : 'rotateY(-90deg) scale(0.8)',
        }}
      >
        <Dices size={17} />
      </div>
    </div>
  );
});

export const BottomNav = memo(function BottomNav() {
  const location = useLocation();
  const unreadCount = useUnreadMessages();
  const { data: galleryRequestCount } = useGalleryRequestCount();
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
      <div className="flex items-center gap-0.5 rounded-full bg-dark-lighter/95 backdrop-blur-xl py-1 px-2 shadow-[0_-2px_20px_rgba(0,0,0,0.3)] border border-white/5">
        <Link to="/" className={`bottom-nav-item ${location.pathname === "/" ? "active" : ""}`}>
          <Home size={17} />
          <span className="text-[8px] leading-none">Início</span>
        </Link>
        <Link to="/rooms" className={`bottom-nav-item ${location.pathname.startsWith("/rooms") ? "active" : ""}`}>
          <MessageSquare size={17} />
          <span className="text-[8px]">Salas</span>
        </Link>
        <Link to="/chat" className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}>
          <div className="relative">
            <MessageCircle size={17} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[7px] text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[8px]">Chat</span>
        </Link>
        <Link to="/galeria-privada" className={`bottom-nav-item ${location.pathname === "/galeria-privada" ? "active" : ""}`}>
          <div className="relative">
            <ImageIcon size={17} />
            {(galleryRequestCount || 0) > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[7px] text-white">
                {galleryRequestCount}
              </span>
            )}
          </div>
          <span className="text-[8px]">Galeria</span>
        </Link>
        <Link
          to="/"
          className="relative -mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-primary/10 border border-white/10 shadow-[0_4px_18px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-transform active:scale-95 hover:scale-105"
          aria-label="Início"
        >
          <img src={logoAba.url} alt="Logo" className="h-8 w-8 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />
        </Link>
        <Link to={tvSorteTarget} className={`bottom-nav-item ${isTvOrSorte ? "active" : ""}`}>
          <TvRoletaIcon isActive={isTvOrSorte} />
          <span className="text-[8px]">{tvSorteTarget === "/tv" ? "TV" : "Giro"}</span>
        </Link>
        <Link to="/profile" className={`bottom-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
          <User size={17} />
          <span className="text-[8px]">Perfil</span>
        </Link>
      </div>
    </nav>
  );
});
