import { Home, MessageSquare, User, MessageCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { DirectMessagesWindow } from "./chat/DirectMessagesWindow";

export function BottomNav() {
  const location = useLocation();
  const user = useUser();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDirectMessagesOpen, setIsDirectMessagesOpen] = useState(false);
  
  useEffect(() => {
    if (!user) return;

    // Subscribe to new direct messages
    const channel = supabase
      .channel('direct_messages_count')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchUnreadCount();
        }
      )
      .subscribe();

    // Initial fetch
    fetchUnreadCount();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchUnreadCount = async () => {
    if (!user) return;

    try {
      const { count } = await supabase
        .from('direct_messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .is('read_at', null);

      setUnreadCount(count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };
  
  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-800 bg-dark p-2">
        <div className="mx-auto flex max-w-md justify-around">
          <Link to="/" className={`bottom-nav-item ${location.pathname === "/" ? "active" : ""}`}>
            <Home size={24} />
            <span className="text-xs">Início</span>
          </Link>
          <Link to="/salas" className={`bottom-nav-item ${location.pathname === "/salas" ? "active" : ""}`}>
            <MessageSquare size={24} />
            <span className="text-xs">Salas</span>
          </Link>
          <button 
            onClick={() => setIsDirectMessagesOpen(true)}
            className={`bottom-nav-item ${location.pathname === "/chat" ? "active" : ""}`}
          >
            <div className="relative">
              <MessageCircle size={24} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white">
                  {unreadCount}
                </span>
              )}
            </div>
            <span className="text-xs">Chat</span>
          </button>
          <Link to="/perfil" className={`bottom-nav-item ${location.pathname === "/perfil" ? "active" : ""}`}>
            <User size={24} />
            <span className="text-xs">Perfil</span>
          </Link>
        </div>
      </nav>

      <DirectMessagesWindow 
        open={isDirectMessagesOpen} 
        onOpenChange={setIsDirectMessagesOpen}
      />
    </>
  );
}