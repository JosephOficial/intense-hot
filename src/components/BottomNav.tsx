
import { Home, MessageSquare, User, MessageCircle, PartyPopper, Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export function BottomNav() {
  const location = useLocation();
  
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
        <Link to="/my-rooms" className={`bottom-nav-item ${location.pathname.startsWith("/my-rooms") ? "active" : ""}`}>
          <Settings size={20} />
          <span className="text-xs">Minhas</span>
        </Link>
        <Link to="/parties" className={`bottom-nav-item ${location.pathname.startsWith("/parties") ? "active" : ""}`}>
          <PartyPopper size={20} />
          <span className="text-xs">Festas</span>
        </Link>
        <Link to="/chat" className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}>
          <div className="relative">
            <MessageCircle size={20} />
            <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-[9px] text-white">
              3
            </span>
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
