import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

interface RoomVideoModalProps {
  roomId: string;
  roomName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const YT_VIDEO_ID = "2Cl5bVdD25Y";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

function loadYouTubeAPI(): Promise<any> {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve(window.YT);
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
  });
}

export function RoomVideoModal({ roomId, roomName, open, onOpenChange }: RoomVideoModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<number | null>(null);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [hideForever, setHideForever] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowCloseButton(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (playerRef.current?.destroy) {
        try { playerRef.current.destroy(); } catch {}
        playerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    // Libera o fechar no fim do vídeo ou quando ele fica 6 s sem andar (bloqueado, sem internet, pausado).
    let lastTime = 0;
    let lastProgress = Date.now();
    intervalRef.current = window.setInterval(() => {
      const player = playerRef.current;
      const cur = player?.getCurrentTime?.() || 0;
      const dur = player?.getDuration?.() || 0;
      if (cur !== lastTime) {
        lastTime = cur;
        lastProgress = Date.now();
      }
      if ((dur > 0 && dur - cur <= 3) || Date.now() - lastProgress > 6000) setShowCloseButton(true);
    }, 300);
    loadYouTubeAPI().then((YT) => {
      if (cancelled || !containerRef.current) return;
      playerRef.current = new YT.Player(containerRef.current, {
        videoId: YT_VIDEO_ID,
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          fs: 0,
        },
        events: {
          onReady: (e: any) => {
            try { e.target.playVideo(); } catch {}
          },
          onStateChange: (e: any) => {
            // 0 = ended
            if (e.data === 0) setShowCloseButton(true);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [open]);

  const handleClose = () => {
    if (hideForever) {
      localStorage.setItem(`room-video-hide-${roomId}`, "1");
    }
    localStorage.setItem(`room-video-${roomId}`, Date.now().toString());
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] !m-0 flex flex-col bg-black/90 p-2 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-label={`Como funciona a sala ${roomName}`}>
      {/* Título elegante */}
      <div className="text-center pt-1 pb-2 shrink-0">
        <p className="text-[10px] tracking-[0.4em] text-white/50 uppercase mb-1">Bem-vindo a</p>
        <h2
          className="text-2xl sm:text-3xl font-light text-white tracking-wide"
          style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', Georgia, serif", fontStyle: "italic" }}
        >
          Como funciona a sala
        </h2>
        <div className="mx-auto mt-2 h-px w-16 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <p
          className="mt-2 text-lg sm:text-xl font-semibold text-white tracking-[0.2em]"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          {roomName}
        </p>
      </div>

      {/* Vídeo (sem moldura preta extra) */}
      <div className="flex-1 flex items-center justify-center min-h-0 px-2 py-2">
        <div className="relative h-full max-h-full aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
          <div ref={containerRef} className="absolute inset-0 w-full h-full" />
          <div className="absolute inset-0 pointer-events-none" />
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 pb-2 flex flex-col items-center gap-3 shrink-0">
        <label className="flex items-center gap-2 text-white text-sm bg-white/10 px-4 py-2 rounded-full backdrop-blur-md cursor-pointer">
          <Checkbox
            checked={hideForever}
            onCheckedChange={(c) => {
              const v = c as boolean;
              setHideForever(v);
              if (v) {
                localStorage.setItem(`room-video-hide-${roomId}`, "1");
              } else {
                localStorage.removeItem(`room-video-hide-${roomId}`);
              }
            }}
            className="border-white/60 data-[state=checked]:bg-primary"
          />
          Não mostrar mais
        </label>

        {showCloseButton && (
          <button
            onClick={handleClose}
            className="w-full max-w-xs animate-fade-in bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-full text-lg shadow-2xl tracking-widest"
          >
            FECHAR
          </button>
        )}
      </div>
    </div>
  );
}
