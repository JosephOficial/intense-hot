
import { Home, MessageSquare, User, MessageCircle, PartyPopper, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useDirectMessageCounts } from "@/hooks/useDirectMessageCounts";

export function BottomNav() {
  const location = useLocation();
  const { unreadCount } = useDirectMessageCounts();
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-800 bg-dark p-2">
      <div className="mx-auto flex max-w-lg justify-around">
        <Link to="/" className={`bottom-nav-item ${location.pathname === "/" ? "active" : ""}`}>
          <Home size={20} />
          <span className="text-xs">Início</span>
        </Link>
        <Link to="/rooms" className={`bottom-nav-item ${location.pathname.startsWith("/rooms") ? "active" : ""}`}>
          <MessageSquare size={20} />
          <span className="text-xs">Salas</span>
        </Link>
        <Link to="/my-groups" className={`bottom-nav-item ${location.pathname.startsWith("/my-groups") ? "active" : ""}`}>
          <Users size={20} />
          <span className="text-xs">Meus Grupos</span>
        </Link>
        <Link to="/parties" className={`bottom-nav-item ${location.pathname.startsWith("/parties") ? "active" : ""}`}>
          <PartyPopper size={20} />
          <span className="text-xs">Festas</span>
        </Link>
        <Link to="/chat" className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}>
          <div className="relative">
            <MessageCircle size={20} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
          <span className="text-xs">Chat</span>
        </Link>
        <Link to="/profile" className={`bottom-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
          <User size={20} />
          <span className="text-xs">Perfil</span>
        </Link>
      </div>
    </nav>
  );
}
