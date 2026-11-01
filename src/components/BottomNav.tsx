import { Home, MessageSquare, User, MessageCircle, Tv, Dices, ImageIcon } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { memo, useState, useEffect, useCallback, useRef } from "react";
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

const FireBurst = memo(function FireBurst({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1400);
    return () => clearTimeout(t);
  }, [onDone]);

  const flames = Array.from({ length: 14 });

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center">
      <div className="relative">
        <img
          src={logoAba.url}
          alt=""
          className="h-40 w-40 object-contain animate-fire-pop drop-shadow-[0_0_40px_rgba(255,120,20,0.9)]"
        />
        {flames.map((_, i) => {
          const angle = (i / flames.length) * Math.PI * 2;
          const dx = Math.cos(angle) * 120;
          const dy = Math.sin(angle) * 120 - 40;
          return (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 h-4 w-4 rounded-full animate-fire-float"
              style={{
                background: 'radial-gradient(circle, rgba(255,220,80,0.95) 0%, rgba(255,90,20,0.85) 45%, rgba(200,20,20,0) 75%)',
                filter: 'blur(2px)',
                ['--dx' as string]: `${dx}px`,
                ['--dy' as string]: `${dy}px`,
                animationDelay: `${i * 40}ms`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
});

export const BottomNav = memo(function BottomNav() {
  const location = useLocation();
  const unreadCount = useUnreadMessages();
  const { data: galleryRequestCount } = useGalleryRequestCount();
  const isTvOrSorte = location.pathname === "/tv" || location.pathname === "/sorte";
  const [burst, setBurst] = useState(false);
  const navigate = useNavigate();
  const finishBurst = useCallback(() => { setBurst(false); navigate("/streamer"); }, [navigate]);

  // Streamer mode: the bar hides by itself and only appears on demand.
  const isStreamer = location.pathname.startsWith("/streamer");
  const [revealed, setRevealed] = useState(false);
  const hidden = isStreamer && !revealed;
  const hideTimer = useRef<number | null>(null);
  const lastScrollY = useRef(0);

  const showTemporarily = useCallback(() => {
    setRevealed(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setRevealed(false), 2800);
  }, []);

  useEffect(() => {
    if (!isStreamer) {
      setRevealed(false);
      if (hideTimer.current) { window.clearTimeout(hideTimer.current); hideTimer.current = null; }
      lastScrollY.current = 0;
    }
  }, [isStreamer]);

  // Desktop: moving the mouse to the bottom center reveals the bar.
  useEffect(() => {
    if (!isStreamer) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: MouseEvent) => {
      const nearBottom = e.clientY > window.innerHeight - 140;
      const inCenter = e.clientX > window.innerWidth * 0.18 && e.clientX < window.innerWidth * 0.82;
      if (nearBottom && inCenter) showTemporarily();
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [isStreamer, showTemporarily]);

  // Mobile/tablet: scrolling up reveals the bar; a touch near the bottom edge too.
  useEffect(() => {
    if (!isStreamer) return;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < lastScrollY.current - 8) showTemporarily();
      lastScrollY.current = y;
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && t.clientY > window.innerHeight - 36) showTemporarily();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouch);
    };
  }, [isStreamer, showTemporarily]);


  const [tvSorteTarget, setTvSorteTarget] = useState("/tv");

  useEffect(() => {
    const interval = setInterval(() => {
      setTvSorteTarget(prev => prev === "/tv" ? "/sorte" : "/tv");
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {burst && <FireBurst onDone={finishBurst} />}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-3 transition-all duration-300 ${hidden ? "pointer-events-none translate-y-24 opacity-0" : "translate-y-0 opacity-100"}`}
        aria-hidden={hidden}
      >
        <div className="flex items-center gap-1 rounded-full bg-dark-lighter/95 backdrop-blur-xl py-1.5 px-3 shadow-[0_-2px_20px_rgba(0,0,0,0.3)] border border-white/5">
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

          <button
            type="button"
            onClick={() => setBurst(true)}
            className="relative -mt-5 mx-1 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/40 via-red-500/30 to-primary/20 border border-white/15 shadow-[0_4px_18px_rgba(255,80,20,0.45)] backdrop-blur-xl transition-transform active:scale-95 hover:scale-105"
            aria-label="Aba"
          >
            <img src={logoAba.url} alt="Logo" className="h-8 w-8 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]" />
          </button>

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
    </>
  );
});
