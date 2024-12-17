import { Link, useLocation } from "react-router-dom";
import { Home, Users2, User, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-gray-800 bg-dark text-gray-400">
      <Link
        to="/"
        className={cn(
          "flex flex-col items-center transition-colors duration-200",
          location.pathname === "/" && "text-primary"
        )}
      >
        <Home className="h-6 w-6" />
        <span className="text-xs">Início</span>
      </Link>

      <Link
        to="/salas"
        className={cn(
          "flex flex-col items-center transition-colors duration-200",
          location.pathname === "/salas" && "text-primary"
        )}
      >
        <Users2 className="h-6 w-6" />
        <span className="text-xs">Grupos</span>
      </Link>

      <Link
        to="/chat"
        className={cn(
          "flex flex-col items-center transition-colors duration-200",
          location.pathname === "/chat" && "text-primary"
        )}
      >
        <MessageSquare className="h-6 w-6" />
        <span className="text-xs">Mensagens</span>
      </Link>

      <Link
        to="/perfil"
        className={cn(
          "flex flex-col items-center transition-colors duration-200",
          location.pathname === "/perfil" && "text-primary"
        )}
      >
        <User className="h-6 w-6" />
        <span className="text-xs">Perfil</span>
      </Link>
    </nav>
  );
}