import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { X, Maximize2, Tv } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVMiniPlayerProps {
  channel: TVChannel | null;
  onExpand: () => void;
  onClose: () => void;
}

export function TVMiniPlayer({ channel, onExpand, onClose }: TVMiniPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState(false);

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
      <div className="relative w-full aspect-video bg-black/90 flex flex-col items-center justify-center gap-2">
        <Tv className="h-10 w-10 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground/60">Selecione um canal para assistir</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full aspect-video bg-black"
    >
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <span className="text-muted-foreground text-sm">Indisponível</span>
        </div>
      ) : (
        <video ref={videoRef} muted playsInline className="w-full h-full object-contain" />
      )}

      {/* Overlay info */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-3">
        <div className="flex items-center gap-2">
          <img src={channel.logo} alt="" className="h-6 w-6 rounded object-contain bg-white/10 p-0.5" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          <div>
            <p className="text-xs font-semibold text-white">{channel.name}</p>
            <p className="text-[10px] text-white/60">{channel.category}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onExpand} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
            <Maximize2 className="h-4 w-4" />
          </button>
          <button onClick={onClose} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
