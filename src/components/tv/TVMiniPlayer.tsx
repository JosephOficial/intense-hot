import { useEffect, useRef, useState, memo, useCallback } from "react";
import Hls from "hls.js";
import { X, Maximize2, Tv, Volume2, VolumeX, Volume1, Grid2X2, Minus } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVMiniPlayerProps {
  channel: TVChannel | null;
  onExpand: () => void;
  onClose: () => void;
  quadSlotIds?: number[];
  onQuadSlotsChange?: (ids: number[]) => void;
}

interface QuadSlot {
  channel: TVChannel;
}

// Single video tile for quad view
const QuadTile = memo(function QuadTile({
  channel, isSelected, muted, onClick, onDoubleClick,
}: {
  channel: TVChannel; isSelected: boolean; muted: boolean;
  onClick: () => void; onDoubleClick: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState(false);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    setError(false);
    const isHls = channel.streamUrl.includes(".m3u8");
    if (isHls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hlsRef.current = hls;
      hls.loadSource(channel.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); });
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) setError(true); });
    } else {
      video.src = channel.streamUrl;
      video.addEventListener("loadeddata", () => { video.play().catch(() => {}); });
      video.addEventListener("error", () => setError(true));
    }
    return () => { if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; } };
  }, [channel.streamUrl]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  const handleClick = () => {
    if (clickTimer.current) { clearTimeout(clickTimer.current); clickTimer.current = null; onDoubleClick(); return; }
    clickTimer.current = setTimeout(() => { clickTimer.current = null; onClick(); }, 300);
  };

  return (
    <button onClick={handleClick}
      className={`relative w-full h-full overflow-hidden transition-all duration-300 ${
        isSelected ? "ring-2 ring-white/60 shadow-[0_0_12px_2px_rgba(255,255,255,0.2)]" : "ring-1 ring-white/10"
      }`}>
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <span className="text-muted-foreground text-[10px]">Offline</span>
        </div>
      ) : (
        <video ref={videoRef} muted={muted} playsInline className="w-full h-full object-contain bg-black" />
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1">
        <p className="text-[9px] font-medium text-white truncate">{channel.name}</p>
      </div>
    </button>
  );
});

export function TVMiniPlayer({ channel, onExpand, onClose, quadSlotIds, onQuadSlotsChange }: TVMiniPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [muted, setMuted] = useState(true);
  const [quadMode, setQuadMode] = useState(false);
  const [quadSlots, setQuadSlots] = useState<QuadSlot[]>([]);
  const [selectedQuadIndex, setSelectedQuadIndex] = useState(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Volume icon
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    setMuted(val === 0);
    if (videoRef.current) { videoRef.current.volume = val; videoRef.current.muted = val === 0; }
  };

  const toggleMute = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    if (videoRef.current) { videoRef.current.muted = newMuted; }
  };

  // Double click handler for single mode
  const handleSingleDoubleClick = useCallback(() => {
    if (clickTimer.current) { clearTimeout(clickTimer.current); clickTimer.current = null; onExpand(); return; }
    clickTimer.current = setTimeout(() => { clickTimer.current = null; }, 300);
  }, [onExpand]);

  // Main single-channel video setup
  useEffect(() => {
    if (quadMode) return;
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
    return () => { if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; } };
  }, [channel?.streamUrl, quadMode]);

  // Sync quad slots to parent
  useEffect(() => {
    if (onQuadSlotsChange && quadSlots.length > 0) {
      onQuadSlotsChange(quadSlots.map(s => s.channel.id));
    }
  }, [quadSlots, onQuadSlotsChange]);

  const enterQuadMode = () => {
    if (channel && quadSlots.length === 0) {
      setQuadSlots([{ channel }]);
      setSelectedQuadIndex(0);
    }
    setQuadMode(true);
  };

  const exitQuadMode = () => setQuadMode(false);

  const handleQuadSelect = (index: number) => setSelectedQuadIndex(index);

  const addToQuad = (ch: TVChannel) => {
    setQuadSlots(prev => {
      if (prev.find(s => s.channel.id === ch.id)) return prev;
      if (prev.length >= 4) {
        const newSlots = [...prev];
        const replaceIdx = prev.length - 1 === selectedQuadIndex
          ? (prev.length > 1 ? prev.length - 2 : 0) : prev.length - 1;
        newSlots[replaceIdx] = { channel: ch };
        return newSlots;
      }
      return [...prev, { channel: ch }];
    });
    if (!quadMode) setQuadMode(true);
  };

  useEffect(() => {
    (window as any).__tvAddToQuad = addToQuad;
    return () => { delete (window as any).__tvAddToQuad; };
  }, [quadSlots, selectedQuadIndex, quadMode]);

  // Volume slider component
  const VolumeControl = (
    <div className="flex items-center gap-1.5">
      <button onClick={toggleMute} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
        <VolumeIcon className="h-4 w-4 md:h-3.5 md:w-3.5" />
      </button>
      <input
        type="range" min="0" max="1" step="0.05"
        value={muted ? 0 : volume}
        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
        className="w-16 h-1 accent-white appearance-none bg-white/20 rounded-full cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
      />
    </div>
  );

  if (!channel && !quadMode) {
    return (
      <div className="relative w-full md:max-w-sm aspect-video bg-black/90 flex flex-col items-center justify-center gap-2 md:rounded-lg md:mx-3 md:my-2">
        <Tv className="h-10 w-10 md:h-6 md:w-6 text-muted-foreground/40" />
        <p className="text-sm md:text-xs text-muted-foreground/60">Selecione um canal para assistir</p>
      </div>
    );
  }

  // Quad mode view
  if (quadMode && quadSlots.length > 0) {
    return (
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="relative w-full bg-black md:rounded-lg md:mx-3 md:my-2">
        <div className={`grid gap-0.5 aspect-video ${
          quadSlots.length <= 1 ? "grid-cols-1" :
          quadSlots.length === 2 ? "grid-cols-2" :
          "grid-cols-2 grid-rows-2"
        }`}>
          {quadSlots.map((slot, index) => (
            <QuadTile key={slot.channel.id} channel={slot.channel}
              isSelected={index === selectedQuadIndex}
              muted={index !== selectedQuadIndex || muted}
              onClick={() => handleQuadSelect(index)}
              onDoubleClick={onExpand}
            />
          ))}
          {quadSlots.length < 4 && Array.from({ length: 4 - quadSlots.length }).map((_, i) => (
            <div key={`empty-${i}`} className="bg-black/60 flex items-center justify-center ring-1 ring-white/5">
              <div className="text-center">
                <Tv className="h-4 w-4 text-muted-foreground/30 mx-auto mb-1" />
                <p className="text-[8px] text-muted-foreground/40">Vazio</p>
              </div>
            </div>
          ))}
        </div>
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-2 md:p-1.5 md:rounded-b-lg">
          <div className="flex items-center gap-2">
            {quadSlots[selectedQuadIndex]?.channel.logo && <img src={quadSlots[selectedQuadIndex]?.channel.logo} alt=""
              className="h-5 w-5 rounded object-contain bg-white/10 p-0.5"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />}
            <div>
              <p className="text-[10px] font-semibold text-white">{quadSlots[selectedQuadIndex]?.channel.name}</p>
              <p className="text-[8px] text-white/50">{quadSlots.length}/4 canais • Quad View</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {VolumeControl}
            <button onClick={onExpand} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
              <Maximize2 className="h-4 w-4 md:h-3.5 md:w-3.5" />
            </button>
            <button onClick={exitQuadMode} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20" title="Sair do Quad View">
              <Minus className="h-4 w-4 md:h-3.5 md:w-3.5" />
            </button>
            <button onClick={onClose} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
              <X className="h-4 w-4 md:h-3.5 md:w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Single channel mode
  return (
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
      onClick={handleSingleDoubleClick}
      className="relative w-full md:max-w-sm aspect-video bg-black md:rounded-lg md:mx-3 md:my-2 cursor-pointer">
      {error ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black md:rounded-lg">
          <span className="text-muted-foreground text-sm">Indisponível</span>
        </div>
      ) : (
        <video ref={videoRef} muted={muted} playsInline className="w-full h-full object-contain md:rounded-lg" />
      )}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-2 md:p-1.5 md:rounded-b-lg"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          {channel!.logo && <img src={channel!.logo} alt="" className="h-6 w-6 md:h-5 md:w-5 rounded object-contain bg-white/10 p-0.5"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />}
          <div>
            <p className="text-xs md:text-[10px] font-semibold text-white">{channel!.name}</p>
            <p className="text-[10px] md:text-[8px] text-white/60">{channel!.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {VolumeControl}
          <button onClick={enterQuadMode} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20" title="Quad View">
            <Grid2X2 className="h-4 w-4 md:h-3.5 md:w-3.5" />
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
