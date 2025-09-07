
import { Home, MessageSquare, User, MessageCircle, PartyPopper, Heart } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export function BottomNav() {
  const location = useLocation();
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-800 bg-dark p-2">
      <div className="mx-auto flex max-w-md justify-around">
        <Link to="/" className={`bottom-nav-item ${location.pathname === "/" ? "active" : ""}`}>
          <Home size={24} />
          <span className="text-xs">Início</span>
        </Link>
        <Link to="/rooms" className={`bottom-nav-item ${location.pathname.startsWith("/rooms") ? "active" : ""}`}>
          <MessageSquare size={24} />
          <span className="text-xs">Salas</span>
        </Link>
        <Link to="/divulgacoes" className={`bottom-nav-item ${location.pathname.startsWith("/divulgacoes") || location.pathname.startsWith("/creator") ? "active" : ""}`}>
          <Heart size={24} />
          <span className="text-xs">Divulgações</span>
        </Link>
        <Link to="/chat" className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}>
          <div className="relative">
            <MessageCircle size={24} />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white">
              3
            </span>
          </div>
          <span className="text-xs">Chat</span>
        </Link>
        <Link to="/profile" className={`bottom-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
          <User size={24} />
          <span className="text-xs">Perfil</span>
        </Link>
      </div>
    </nav>
  );
}
