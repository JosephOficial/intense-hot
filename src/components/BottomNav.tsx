import { Link, useLocation } from "react-router-dom";
import { Home, Users2, User, MessageSquare, History } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { DirectMessagesModal } from "./chat/DirectMessagesModal";

export function BottomNav() {
  const location = useLocation();
  const [showMessages, setShowMessages] = useState(false);

  return (
    <>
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
          <span className="text-xs">Salas</span>
        </Link>

        <Link
          to="/status"
          className={cn(
            "flex flex-col items-center transition-colors duration-200",
            location.pathname === "/status" && "text-primary"
          )}
        >
          <History className="h-6 w-6" />
          <span className="text-xs">Status</span>
        </Link>

        <button
          onClick={() => setShowMessages(true)}
          className={cn(
            "flex flex-col items-center transition-colors duration-200",
            showMessages && "text-primary"
          )}
        >
          <MessageSquare className="h-6 w-6" />
          <span className="text-xs">Chat</span>
        </button>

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

      <DirectMessagesModal 
        open={showMessages} 
        onOpenChange={setShowMessages} 
      />
    </>
  );
}