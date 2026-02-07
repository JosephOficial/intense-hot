import { Home, MessageSquare, User, MessageCircle, Tv } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { memo } from "react";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";

export const BottomNav = memo(function BottomNav() {
  const location = useLocation();
  const unreadCount = useUnreadMessages();
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
      <div className="mx-auto flex max-w-md justify-around rounded-2xl bg-dark-lighter/95 backdrop-blur-xl p-2 shadow-[0_-4px_30px_rgba(0,0,0,0.3)] border border-white/5">
        <Link to="/" className={`bottom-nav-item ${location.pathname === "/" ? "active" : ""}`}>
          <Home size={22} />
          <span className="text-[10px]">Início</span>
        </Link>
        <Link to="/rooms" className={`bottom-nav-item ${location.pathname.startsWith("/rooms") ? "active" : ""}`}>
          <MessageSquare size={22} />
          <span className="text-[10px]">Salas</span>
        </Link>
        <Link to="/chat" className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}>
          <div className="relative">
            <MessageCircle size={22} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px]">Chat</span>
        </Link>
        <Link to="/tv" className={`bottom-nav-item ${location.pathname === "/tv" ? "active" : ""}`}>
          <Tv size={22} />
          <span className="text-[10px]">TV</span>
        </Link>
        <Link to="/profile" className={`bottom-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
          <User size={22} />
          <span className="text-[10px]">Perfil</span>
        </Link>
      </div>
    </nav>
  );
});