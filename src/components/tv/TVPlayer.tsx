import { useEffect, useRef, useState, useCallback } from "react";
import Hls from "hls.js";
import { X, Radio, AlertTriangle, Loader2, Heart, Minimize2 } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVPlayerProps {
  channel: TVChannel;
  onClose: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export function TVPlayer({ channel, onClose, isFavorite, onToggleFavorite }: TVPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleDoubleClick = useCallback(() => {
    if (clickTimer.current) { clearTimeout(clickTimer.current); clickTimer.current = null; onClose(); return; }
    clickTimer.current = setTimeout(() => { clickTimer.current = null; }, 300);
  }, [onClose]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    setError(false);
    setLoading(true);
    const isHls = channel.streamUrl.includes(".m3u8");
    if (isHls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true, maxBufferLength: 30, maxMaxBufferLength: 60 });
      hlsRef.current = hls;
      hls.loadSource(channel.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { setLoading(false); video.play().catch(() => {}); });
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) { setError(true); setLoading(false); } });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = channel.streamUrl;
      video.addEventListener("loadedmetadata", () => { setLoading(false); video.play().catch(() => {}); });
      video.addEventListener("error", () => { setError(true); setLoading(false); });
    } else {
      video.src = channel.streamUrl;
      video.addEventListener("loadeddata", () => { setLoading(false); video.play().catch(() => {}); });
      video.addEventListener("error", () => { setError(true); setLoading(false); });
    }
    return () => { if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; } };
  }, [channel.streamUrl]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col bg-black">
      <div className="flex items-center justify-between px-4 py-3 bg-black/80">
        <div className="flex items-center gap-3">
          {channel.logo && <img src={channel.logo} alt={channel.name}
            className="h-8 w-8 rounded-lg object-contain bg-white/10 p-0.5"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />}
          <div>
            <h2 className="text-sm font-bold text-white">{channel.name}</h2>
            <p className="text-xs text-white/50">{channel.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
            <Radio className="h-2.5 w-2.5 animate-pulse" /><span>AO VIVO</span>
          </div>
          {onToggleFavorite && (
            <button onClick={onToggleFavorite} className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors">
              <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            </button>
          )}
          <button onClick={onClose} className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors">
            <Minimize2 className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-black relative cursor-pointer" onClick={handleDoubleClick}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
          </div>
        )}
        {error ? (
          <div className="flex flex-col items-center gap-3 text-center px-8">
            <AlertTriangle className="h-12 w-12 text-yellow-500" />
            <p className="text-white font-medium">Stream indisponível</p>
            <p className="text-sm text-white/50">Este canal pode estar temporariamente fora do ar.</p>
          </div>
        ) : (
          <video ref={videoRef} controls playsInline className="w-full h-full max-h-full object-contain" />
        )}
      </div>
    </motion.div>
  );
}
