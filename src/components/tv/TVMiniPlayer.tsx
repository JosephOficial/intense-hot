import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { X, Maximize2, Tv, Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVMiniPlayerProps {
  channel: TVChannel | null;
  onExpand: () => void;
  onClose: () => void;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
}

export function TVMiniPlayer({ channel, onExpand, onClose }: TVMiniPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState(false);
  const [muted, setMuted] = useState(true);
  const isMobile = useIsMobile();

  const toggleMute = () => {
    setMuted(prev => {
      if (videoRef.current) videoRef.current.muted = !prev;
      return !prev;
    });
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !channel) return;

    setError(false);
    const isHls = channel.streamUrl.includes(".m3u8");

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hlsRef.current = hls;
      hls.loadSource(channel.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); });
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) setError(true); });
    } else if (channel) {
      video.src = channel.streamUrl;
      video.addEventListener("loadeddata", () => { video.play().catch(() => {}); });
      video.addEventListener("error", () => setError(true));
    }

    return () => {
      if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
    };
  }, [channel?.streamUrl]);

  // Placeholder when no channel selected
  if (!channel) {
    return (
      <div className="relative w-full md:max-w-sm aspect-video bg-black/90 flex flex-col items-center justify-center gap-2 md:rounded-lg md:mx-3 md:my-2">
        <Tv className="h-10 w-10 md:h-6 md:w-6 text-muted-foreground/40" />
        <p className="text-sm md:text-xs text-muted-foreground/60">Selecione um canal para assistir</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full md:max-w-sm aspect-video bg-black md:rounded-lg md:mx-3 md:my-2"
    >
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black md:rounded-lg">
          <span className="text-muted-foreground text-sm">Indisponível</span>
        </div>
      ) : (
        <video ref={videoRef} muted={muted} playsInline className="w-full h-full object-contain md:rounded-lg" />
      )}

      {/* Overlay info */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-2 md:p-1.5 md:rounded-b-lg">
        <div className="flex items-center gap-2">
          <img src={channel.logo} alt="" className="h-6 w-6 md:h-5 md:w-5 rounded object-contain bg-white/10 p-0.5" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          <div>
            <p className="text-xs md:text-[10px] font-semibold text-white">{channel.name}</p>
            <p className="text-[10px] md:text-[8px] text-white/60">{channel.category}</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {/* Volume button - always visible on mobile */}
          <button onClick={toggleMute} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
            {muted ? <VolumeX className="h-4 w-4 md:h-3.5 md:w-3.5" /> : <Volume2 className="h-4 w-4 md:h-3.5 md:w-3.5" />}
          </button>
          <button onClick={onExpand} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
            <Maximize2 className="h-4 w-4 md:h-3.5 md:w-3.5" />
          </button>
          <button onClick={onClose} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
            <X className="h-4 w-4 md:h-3.5 md:w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
