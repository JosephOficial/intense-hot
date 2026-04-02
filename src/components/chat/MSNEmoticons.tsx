import { useEffect, useRef, useState, memo } from "react";

// MSN-style emoticon definitions with animations and sounds
export interface MSNEmoticon {
  id: string;
  emoji: string;
  name: string;
  animation: string; // CSS animation class
  sound: string; // base64 audio or oscillator config
  soundType: 'oscillator' | 'noise';
  frequency?: number;
  duration: number; // ms
}

export const MSN_EMOTICONS: MSNEmoticon[] = [
  {
    id: "msn-laugh",
    emoji: "😂",
    name: "Gargalhada",
    animation: "msn-bounce-spin",
    sound: "laugh",
    soundType: "oscillator",
    frequency: 800,
    duration: 2000,
  },
  {
    id: "msn-heart",
    emoji: "❤️",
    name: "Coração",
    animation: "msn-pulse-grow",
    sound: "heart",
    soundType: "oscillator",
    frequency: 440,
    duration: 1800,
  },
  {
    id: "msn-fire",
    emoji: "🔥",
    name: "Fogo",
    animation: "msn-shake-intense",
    sound: "fire",
    soundType: "noise",
    duration: 1500,
  },
  {
    id: "msn-kiss",
    emoji: "😘",
    name: "Beijo",
    animation: "msn-fly-kiss",
    sound: "kiss",
    soundType: "oscillator",
    frequency: 1200,
    duration: 1600,
  },
  {
    id: "msn-angry",
    emoji: "😡",
    name: "Raiva",
    animation: "msn-shake-angry",
    sound: "angry",
    soundType: "noise",
    duration: 2000,
  },
  {
    id: "msn-cry",
    emoji: "😭",
    name: "Chorando",
    animation: "msn-drip-down",
    sound: "cry",
    soundType: "oscillator",
    frequency: 300,
    duration: 2200,
  },
  {
    id: "msn-party",
    emoji: "🎉",
    name: "Festa",
    animation: "msn-explode",
    sound: "party",
    soundType: "oscillator",
    frequency: 600,
    duration: 2000,
  },
  {
    id: "msn-devil",
    emoji: "😈",
    name: "Diabinho",
    animation: "msn-wobble-evil",
    sound: "devil",
    soundType: "oscillator",
    frequency: 200,
    duration: 1800,
  },
  {
    id: "msn-star",
    emoji: "⭐",
    name: "Estrela",
    animation: "msn-star-spin",
    sound: "star",
    soundType: "oscillator",
    frequency: 1000,
    duration: 1500,
  },
  {
    id: "msn-clap",
    emoji: "👏",
    name: "Palmas",
    animation: "msn-clap-bounce",
    sound: "clap",
    soundType: "noise",
    duration: 1800,
  },
  {
    id: "msn-wink",
    emoji: "😜",
    name: "Piscadinha",
    animation: "msn-wink-jump",
    sound: "wink",
    soundType: "oscillator",
    frequency: 900,
    duration: 1400,
  },
  {
    id: "msn-skull",
    emoji: "💀",
    name: "Caveira",
    animation: "msn-ghost-fade",
    sound: "skull",
    soundType: "oscillator",
    frequency: 150,
    duration: 2500,
  },
];

// Sound generator using Web Audio API
function playMSNSound(emoticon: MSNEmoticon) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);

    const dur = emoticon.duration / 1000;

    switch (emoticon.id) {
      case "msn-laugh": {
        // Rapid ascending notes
        for (let i = 0; i < 6; i++) {
          const osc = ctx.createOscillator();
          osc.type = "square";
          osc.frequency.setValueAtTime(400 + i * 100, ctx.currentTime + i * 0.15);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.15);
          osc.stop(ctx.currentTime + i * 0.15 + 0.12);
        }
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
        break;
      }
      case "msn-heart": {
        // Heartbeat double thump
        const freqs = [220, 330, 220, 330];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.3);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.3);
          osc.stop(ctx.currentTime + i * 0.3 + 0.2);
        });
        break;
      }
      case "msn-fire": {
        // Crackling noise
        const bufferSize = ctx.sampleRate * dur;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1000, ctx.currentTime);
        source.connect(filter);
        filter.connect(gainNode);
        source.start();
        break;
      }
      case "msn-kiss": {
        // Pop/smooch sound
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.15);
        osc.connect(gainNode);
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
        break;
      }
      case "msn-angry": {
        // Low rumble
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(80, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + dur);
        osc.connect(gainNode);
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + dur);
        osc.start();
        osc.stop(ctx.currentTime + dur);
        break;
      }
      case "msn-cry": {
        // Descending sad notes
        for (let i = 0; i < 4; i++) {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(500 - i * 80, ctx.currentTime + i * 0.4);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.4);
          osc.stop(ctx.currentTime + i * 0.4 + 0.35);
        }
        break;
      }
      case "msn-party": {
        // Celebration fanfare
        const notes = [523, 659, 784, 1047, 784, 1047];
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.2);
          osc.connect(gainNode);
          osc.start(ctx.currentTime + i * 0.2);
          osc.stop(ctx.currentTime + i * 0.2 + 0.18);
        });
        break;
      }
      case "msn-devil": {
        // Evil low tone
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.5);
        osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 1);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + dur);
        break;
      }
      case "msn-star": {
        // Sparkle ascending
        for (let i = 0; i < 5; i++) {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(800 + i * 200, ctx.currentTime + i * 0.12);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.12);
          g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.12 + 0.15);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.12);
          osc.stop(ctx.currentTime + i * 0.12 + 0.15);
        }
        break;
      }
      case "msn-clap": {
        // Clap bursts
        for (let i = 0; i < 4; i++) {
          const buf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let j = 0; j < d.length; j++) {
            d[j] = (Math.random() * 2 - 1) * Math.exp(-j / (d.length * 0.2));
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.5, ctx.currentTime + i * 0.25);
          src.connect(g);
          g.connect(ctx.destination);
          src.start(ctx.currentTime + i * 0.25);
        }
        break;
      }
      case "msn-wink": {
        // Playful boing
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.1);
        osc.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.3);
        osc.connect(gainNode);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
        break;
      }
      case "msn-skull": {
        // Spooky descending
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + dur);
        osc.connect(gainNode);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + dur);
        osc.start();
        osc.stop(ctx.currentTime + dur);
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

    setTimeout(() => ctx.close(), (emoticon.duration || 2000) + 500);
  } catch (e) {
    console.warn("MSN sound failed:", e);
  }
}

// Animated MSN emoticon display component
interface MSNEmoticonDisplayProps {
  emoticonId: string;
  autoPlay?: boolean;
}

export const MSNEmoticonDisplay = memo(function MSNEmoticonDisplay({ 
  emoticonId, 
  autoPlay = true 
}: MSNEmoticonDisplayProps) {
  const [isAnimating, setIsAnimating] = useState(autoPlay);
  const [hasPlayed, setHasPlayed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const emoticon = MSN_EMOTICONS.find(e => e.id === emoticonId);

  useEffect(() => {
    if (!emoticon) return;
    if (autoPlay && !hasPlayed) {
      setHasPlayed(true);
      setIsAnimating(true);
      playMSNSound(emoticon);
      
      const timer = setTimeout(() => {
        setIsAnimating(false);
      }, emoticon.duration + 500);

      return () => clearTimeout(timer);
    }
  }, [autoPlay, hasPlayed, emoticon]);

  if (!emoticon) return null;

  const handleClick = () => {
    setIsAnimating(true);
    playMSNSound(emoticon);
    setTimeout(() => setIsAnimating(false), emoticon.duration + 500);
  };

  return (
    <div 
      ref={containerRef}
      className="msn-emoticon-container cursor-pointer select-none"
      onClick={handleClick}
      title={`${emoticon.name} (clique para repetir)`}
    >
      <span 
        className={`msn-emoticon inline-block text-6xl ${isAnimating ? emoticon.animation : ''}`}
        style={{ 
          animationDuration: `${emoticon.duration}ms`,
          filter: isAnimating ? 'drop-shadow(0 0 12px rgba(255,255,255,0.6))' : 'none',
        }}
      >
        {emoticon.emoji}
      </span>
      {isAnimating && (
        <div className="msn-particles">
          {Array.from({ length: 6 }).map((_, i) => (
            <span 
              key={i} 
              className="msn-particle"
              style={{
                '--angle': `${i * 60}deg`,
                '--delay': `${i * 0.1}s`,
                animationDuration: `${emoticon.duration}ms`,
              } as React.CSSProperties}
            >
              {emoticon.emoji}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

// Picker grid for MSN emoticons
interface MSNEmoticonPickerProps {
  onSelect: (emoticon: MSNEmoticon) => void;
}

export function MSNEmoticonPicker({ onSelect }: MSNEmoticonPickerProps) {
  const handlePreview = (emoticon: MSNEmoticon) => {
    playMSNSound(emoticon);
  };

  return (
    <div className="w-full p-3 bg-gradient-to-br from-blue-950/80 to-purple-950/80 rounded-xl">
      <div className="flex items-center justify-center gap-2 mb-3">
        <span className="text-lg">💥</span>
        <h3 className="font-semibold text-white text-sm">Emoticons MSN</h3>
        <span className="text-[10px] px-2 py-0.5 bg-blue-500/30 text-blue-300 rounded-full">
          Com som e efeito!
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
        Passe o mouse para ouvir • Clique para enviar
      </p>
    </div>
  );
}
