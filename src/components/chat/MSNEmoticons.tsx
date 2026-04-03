import { useEffect, useRef, useState, memo, createContext, useContext, useCallback } from "react";
import { createPortal } from "react-dom";

// MSN-style emoticon definitions
export interface MSNEmoticon {
  id: string;
  emoji: string;
  name: string;
  sound: string;
  soundType: 'oscillator' | 'noise';
  frequency?: number;
  duration: number;
}

export const MSN_EMOTICONS: MSNEmoticon[] = [
  { id: "msn-laugh", emoji: "😂", name: "Gargalhada", sound: "laugh", soundType: "oscillator", frequency: 800, duration: 3000 },
  { id: "msn-heart", emoji: "❤️", name: "Coração", sound: "heart", soundType: "oscillator", frequency: 440, duration: 3000 },
  { id: "msn-fire", emoji: "🔥", name: "Fogo", sound: "fire", soundType: "noise", duration: 3000 },
  { id: "msn-kiss", emoji: "😘", name: "Beijo", sound: "kiss", soundType: "oscillator", frequency: 1200, duration: 3000 },
  { id: "msn-angry", emoji: "😡", name: "Raiva", sound: "angry", soundType: "noise", duration: 3000 },
  { id: "msn-cry", emoji: "😭", name: "Chorando", sound: "cry", soundType: "oscillator", frequency: 300, duration: 3000 },
  { id: "msn-party", emoji: "🎉", name: "Festa", sound: "party", soundType: "oscillator", frequency: 600, duration: 3000 },
  { id: "msn-devil", emoji: "😈", name: "Diabinho", sound: "devil", soundType: "oscillator", frequency: 200, duration: 3000 },
  { id: "msn-star", emoji: "⭐", name: "Estrela", sound: "star", soundType: "oscillator", frequency: 1000, duration: 3000 },
  { id: "msn-clap", emoji: "👏", name: "Palmas", sound: "clap", soundType: "noise", duration: 3000 },
  { id: "msn-wink", emoji: "😜", name: "Piscadinha", sound: "wink", soundType: "oscillator", frequency: 900, duration: 3000 },
  { id: "msn-skull", emoji: "💀", name: "Caveira", sound: "skull", soundType: "oscillator", frequency: 150, duration: 3000 },
];

// ========== Sound Generator ==========
function playMSNSound(emoticon: MSNEmoticon) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);
    gainNode.gain.setValueAtTime(0.35, ctx.currentTime);

    switch (emoticon.id) {
      case "msn-laugh": {
        for (let i = 0; i < 8; i++) {
          const osc = ctx.createOscillator();
          osc.type = "square";
          osc.frequency.setValueAtTime(300 + i * 80, ctx.currentTime + i * 0.12);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.12);
          osc.stop(ctx.currentTime + i * 0.12 + 0.1);
        }
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
        break;
      }
      case "msn-heart": {
        const beats = [220, 330, 220, 330, 440, 330];
        beats.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.25);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.25);
          osc.stop(ctx.currentTime + i * 0.25 + 0.2);
        });
        break;
      }
      case "msn-fire": {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(1500, ctx.currentTime + 1);
        source.connect(filter);
        filter.connect(gainNode);
        source.start();
        break;
      }
      case "msn-kiss": {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.15);
        osc.frequency.setValueAtTime(1000, ctx.currentTime + 0.5);
        osc.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.65);
        osc.connect(gainNode);
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);
        osc.start();
        osc.stop(ctx.currentTime + 1);
        break;
      }
      case "msn-angry": {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(80, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(200, ctx.currentTime + 0.5);
        osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 1.5);
        osc.connect(gainNode);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 2);
        osc.start();
        osc.stop(ctx.currentTime + 2);
        break;
      }
      case "msn-cry": {
        for (let i = 0; i < 5; i++) {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(500 - i * 60, ctx.currentTime + i * 0.35);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.35);
          osc.stop(ctx.currentTime + i * 0.35 + 0.3);
        }
        break;
      }
      case "msn-party": {
        const notes = [523, 659, 784, 1047, 784, 1047, 1318];
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.18);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.18);
          osc.stop(ctx.currentTime + i * 0.18 + 0.15);
        });
        break;
      }
      case "msn-devil": {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(70, ctx.currentTime + 0.5);
        osc.frequency.linearRampToValueAtTime(130, ctx.currentTime + 1);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 2);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + 2.5);
        break;
      }
      case "msn-star": {
        for (let i = 0; i < 7; i++) {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(600 + i * 200, ctx.currentTime + i * 0.1);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.1);
          g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.2);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.1);
          osc.stop(ctx.currentTime + i * 0.1 + 0.2);
        }
        break;
      }
      case "msn-clap": {
        for (let i = 0; i < 6; i++) {
          const buf = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let j = 0; j < d.length; j++) {
            d[j] = (Math.random() * 2 - 1) * Math.exp(-j / (d.length * 0.15));
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.5, ctx.currentTime + i * 0.2);
          src.connect(g);
          g.connect(ctx.destination);
          src.start(ctx.currentTime + i * 0.2);
        }
        break;
      }
      case "msn-wink": {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);
        osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.25);
        osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.35);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
        break;
      }
      case "msn-skull": {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(500, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 2.5);
        osc.connect(gainNode);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 2.5);
        osc.start();
        osc.stop(ctx.currentTime + 2.5);
        break;
      }
      default: {
        const osc = ctx.createOscillator();
        osc.frequency.setValueAtTime(emoticon.frequency || 440, ctx.currentTime);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    }
    setTimeout(() => ctx.close(), 4000);
  } catch (e) {
    console.warn("MSN sound failed:", e);
  }
}

// ========== Fullscreen Overlay (portal) ==========
interface MSNFullscreenOverlayProps {
  emoticon: MSNEmoticon;
  onDone: () => void;
}

function MSNFullscreenOverlay({ emoticon, onDone }: MSNFullscreenOverlayProps) {
  useEffect(() => {
    playMSNSound(emoticon);
    const timer = setTimeout(onDone, 3200);
    return () => clearTimeout(timer);
  }, [emoticon, onDone]);

  // Generate random particle positions
  const particles = Array.from({ length: 10 }).map((_, i) => {
    const angle = (i / 10) * Math.PI * 2;
    const dist = 150 + Math.random() * 200;
    return {
      px: Math.cos(angle) * dist,
      py: Math.sin(angle) * dist,
      pr: (Math.random() - 0.5) * 720,
      delay: 0.1 + Math.random() * 0.3,
    };
  });

  const sparkles = Array.from({ length: 16 }).map((_, i) => {
    const angle = (i / 16) * Math.PI * 2;
    const dist = 100 + Math.random() * 250;
    return {
      sx: Math.cos(angle) * dist,
      sy: Math.sin(angle) * dist,
      delay: Math.random() * 0.5,
    };
  });

  return createPortal(
    <div className="msn-fullscreen-overlay" onClick={onDone}>
      {/* Shockwave rings */}
      <div className="msn-shockwave" />
      <div className="msn-shockwave msn-shockwave-2" />
      <div className="msn-shockwave msn-shockwave-3" />

      {/* Sparkles */}
      {sparkles.map((s, i) => (
        <div
          key={`sparkle-${i}`}
          className="msn-sparkle"
          style={{
            '--sx': `${s.sx}px`,
            '--sy': `${s.sy}px`,
            '--sdelay': `${s.delay}s`,
            '--sduration': '2s',
          } as React.CSSProperties}
        />
      ))}

      {/* Flying particles (smaller copies of the emoji) */}
      <div className="msn-3d-particles">
        {particles.map((p, i) => (
          <span
            key={`particle-${i}`}
            className="msn-3d-particle"
            style={{
              '--px': `${p.px}px`,
              '--py': `${p.py}px`,
              '--pr': `${p.pr}deg`,
              '--pdelay': `${p.delay}s`,
              '--pduration': '2.5s',
            } as React.CSSProperties}
          >
            {emoticon.emoji}
          </span>
        ))}
      </div>

      {/* Main emoji - pops out in 3D */}
      <span className="msn-fullscreen-emoji">{emoticon.emoji}</span>
    </div>,
    document.body
  );
}

// ========== Global overlay manager (context) ==========
type ShowOverlay = (emoticon: MSNEmoticon) => void;
const MSNOverlayContext = createContext<ShowOverlay | null>(null);

export function useMSNOverlay() {
  return useContext(MSNOverlayContext);
}

export function MSNOverlayProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<MSNEmoticon | null>(null);
  const show = useCallback((emoticon: MSNEmoticon) => {
    setActive(emoticon);
  }, []);

  return (
    <MSNOverlayContext.Provider value={show}>
      {children}
      {active && (
        <MSNFullscreenOverlay emoticon={active} onDone={() => setActive(null)} />
      )}
    </MSNOverlayContext.Provider>
  );
}

// ========== Inline Display (in message bubble) ==========
interface MSNEmoticonDisplayProps {
  emoticonId: string;
  autoPlay?: boolean;
}

export const MSNEmoticonDisplay = memo(function MSNEmoticonDisplay({
  emoticonId,
  autoPlay = true,
}: MSNEmoticonDisplayProps) {
  const [hasPlayed, setHasPlayed] = useState(false);
  const showOverlay = useMSNOverlay();
  const emoticon = MSN_EMOTICONS.find((e) => e.id === emoticonId);

  useEffect(() => {
    if (!emoticon || !autoPlay || hasPlayed) return;
    setHasPlayed(true);
    if (showOverlay) {
      showOverlay(emoticon);
    }
  }, [autoPlay, hasPlayed, emoticon, showOverlay]);

  if (!emoticon) return null;

  const handleClick = () => {
    if (showOverlay) {
      showOverlay(emoticon);
    }
  };

  return (
    <div
      className="msn-emoticon-container cursor-pointer select-none"
      onClick={handleClick}
      title={`${emoticon.name} (clique para repetir)`}
    >
      <span className="text-6xl msn-inline-bounce">{emoticon.emoji}</span>
    </div>
  );
});

// ========== Picker ==========
interface MSNEmoticonPickerProps {
  onSelect: (emoticon: MSNEmoticon) => void;
}

export function MSNEmoticonPicker({ onSelect }: MSNEmoticonPickerProps) {
  const showOverlay = useMSNOverlay();

  const handlePreview = (emoticon: MSNEmoticon) => {
    if (showOverlay) showOverlay(emoticon);
  };

  return (
    <div className="w-full p-3 bg-gradient-to-br from-blue-950/80 to-purple-950/80 rounded-xl">
      <div className="flex items-center justify-center gap-2 mb-3">
        <span className="text-lg">💥</span>
        <h3 className="font-semibold text-white text-sm">Emoticons MSN</h3>
        <span className="text-[10px] px-2 py-0.5 bg-blue-500/30 text-blue-300 rounded-full">
          Efeito 3D + Som!
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2 max-h-[250px] overflow-y-auto">
        {MSN_EMOTICONS.map((emoticon) => (
          <button
            key={emoticon.id}
            onClick={() => onSelect(emoticon)}
            onMouseEnter={() => handlePreview(emoticon)}
            className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/10 active:scale-90 transition-all group"
          >
            <span className="text-3xl group-hover:animate-bounce transition-transform">
              {emoticon.emoji}
            </span>
            <span className="text-[9px] text-gray-400 truncate w-full text-center">
              {emoticon.name}
            </span>
          </button>
        ))}
      </div>
      <p className="text-[10px] text-center text-gray-500 mt-2">
        Passe o mouse para ver o efeito • Clique para enviar
      </p>
    </div>
  );
}
