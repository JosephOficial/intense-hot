import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

interface RoomVideoModalProps {
  roomId: string;
  roomName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RoomVideoModal({ roomId, roomName, open, onOpenChange }: RoomVideoModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [hideForWeek, setHideForWeek] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowCloseButton(false);
    }
  }, [open]);

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration || isNaN(v.duration)) return;
    const remaining = v.duration - v.currentTime;
    setShowCloseButton(remaining <= 3);
  };

  const handleClose = () => {
    const now = Date.now();
    if (hideForWeek) {
      // 7 dias
      localStorage.setItem(`room-video-${roomId}`, (now + 7 * 24 * 60 * 60 * 1000 - 12 * 60 * 60 * 1000).toString());
      // shouldShowVideo compara now - lastShownTime > 12h, então salvamos um timestamp futuro para travar 1 semana
      localStorage.setItem(`room-video-week-${roomId}`, (now + 7 * 24 * 60 * 60 * 1000).toString());
    } else {
      localStorage.setItem(`room-video-${roomId}`, now.toString());
    }
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col">
      {/* Título superior */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/70 to-transparent text-white text-center">
        <p className="text-sm font-semibold truncate">Como funciona a sala {roomName}</p>
      </div>

      {/* Vídeo fullscreen estilo TikTok */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        src={`https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`}
        autoPlay
        playsInline
        muted
        controls={false}
        onTimeUpdate={handleTimeUpdate}
        onError={(e) => console.warn('Video error', e)}
      />

      {/* Footer com botão FECHAR (somente nos últimos 3s) */}
      <div className="absolute bottom-0 left-0 right-0 p-6 pb-10 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center gap-4 z-10">
        <label className="flex items-center gap-2 text-white text-sm bg-black/40 px-3 py-2 rounded-full backdrop-blur-md">
          <Checkbox
            checked={hideForWeek}
            onCheckedChange={(c) => setHideForWeek(c as boolean)}
            className="border-white/60 data-[state=checked]:bg-primary"
          />
          Não mostrar por 1 semana
        </label>

        {showCloseButton && (
          <button
            onClick={handleClose}
            className="w-full max-w-xs animate-fade-in bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-full text-lg shadow-2xl"
          >
            FECHAR
          </button>
        )}
      </div>
    </div>
  );
}
