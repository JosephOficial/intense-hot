import { useEffect, useState, useRef } from "react";
import { Percent, Gift, Crown, RotateCcw, Sparkles, X, Star, Zap } from "lucide-react";

interface Prize {
  label: string;
  color: string;
  textColor: string;
  icon: React.ReactNode;
}

const PRIZES: Prize[] = [
  { label: "10% OFF", color: "#D4AF37", textColor: "#000", icon: <Percent className="w-4 h-4" /> },
  { label: "Fique Tentando", color: "#374151", textColor: "#9CA3AF", icon: <RotateCcw className="w-4 h-4" /> },
  { label: "20% OFF", color: "#10B981", textColor: "#fff", icon: <Percent className="w-4 h-4" /> },
  { label: "Brinde Surpresa", color: "#3B82F6", textColor: "#fff", icon: <Gift className="w-4 h-4" /> },
  { label: "5% OFF", color: "#F97316", textColor: "#fff", icon: <Percent className="w-4 h-4" /> },
  { label: "Fique Tentando", color: "#1F2937", textColor: "#6B7280", icon: <X className="w-4 h-4" /> },
  { label: "Acesso Exclusivo", color: "#8B5CF6", textColor: "#fff", icon: <Crown className="w-4 h-4" /> },
  { label: "Conteúdo Grátis", color: "#EC4899", textColor: "#fff", icon: <Star className="w-4 h-4" /> },
];

interface SpinWheelProps {
  isSpinning: boolean;
  onSpinEnd: (prize: string) => void;
}

// Base64 encoded spinning/clicking sound (short tick sound)
const SPIN_SOUND_URL = "data:audio/wav;base64,UklGRl9vT19teleQAKAAAgABAAEAAABEAQACBQAAAGNobk7AAAAAFAAAAAEAAQD//wEA";

export function SpinWheel({ isSpinning, onSpinEnd }: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);
  const hasSpunRef = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const tickIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Generate tick sound using Web Audio API
  const playTickSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.value = 800 + Math.random() * 400; // Random frequency for variety
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.05);
    } catch (e) {
      // Audio not supported, continue silently
    }
  };

  // Play victory sound
  const playVictorySound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (victory chord)
      
      notes.forEach((freq, index) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.frequency.value = freq;
        oscillator.type = 'sine';
        
        const startTime = ctx.currentTime + index * 0.1;
        gainNode.gain.setValueAtTime(0.15, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.3);
      });
    } catch (e) {
      // Audio not supported
    }
  };

  useEffect(() => {
    if (isSpinning && !hasSpunRef.current) {
      hasSpunRef.current = true;
      
      // Start tick sounds - faster at start, slower at end
      let tickDelay = 50;
      const maxDelay = 300;
      const totalDuration = 3800; // Stop ticks before animation ends
      let elapsed = 0;
      
      const tick = () => {
        if (elapsed < totalDuration) {
          playTickSound();
          elapsed += tickDelay;
          // Gradually slow down the ticks
          tickDelay = Math.min(tickDelay * 1.03, maxDelay);
          tickIntervalRef.current = setTimeout(tick, tickDelay);
        }
      };
      
      tick();
      
      // Random prize selection
      const prizeIndex = Math.floor(Math.random() * PRIZES.length);
      const segmentAngle = 360 / PRIZES.length;
      
      // Calculate rotation
      const prizeAngle = prizeIndex * segmentAngle;
      const extraRotations = 5 * 360;
      const randomOffset = Math.random() * (segmentAngle * 0.6) + (segmentAngle * 0.2);
      
      const finalRotation = extraRotations + (360 - prizeAngle - randomOffset);
      
      setRotation(prev => prev + finalRotation);
      
      // Trigger end after animation
      setTimeout(() => {
        // Clear tick interval
        if (tickIntervalRef.current) {
          clearTimeout(tickIntervalRef.current);
        }
        
        // Play victory sound for winning prizes
        if (!PRIZES[prizeIndex].label.toLowerCase().includes("tentando")) {
          playVictorySound();
        }
        
        onSpinEnd(PRIZES[prizeIndex].label);
        hasSpunRef.current = false;
      }, 4000);
    }
    
    return () => {
      if (tickIntervalRef.current) {
        clearTimeout(tickIntervalRef.current);
      }
    };
  }, [isSpinning, onSpinEnd]);

  const segmentAngle = 360 / PRIZES.length;

  return (
    <div className="relative w-72 h-72 md:w-80 md:h-80">
      {/* Pointer */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20">
        <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-lg" />
        <Zap className="absolute -top-7 left-1/2 -translate-x-1/2 w-4 h-4 text-amber-400" />
      </div>

      {/* Outer ring glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 p-1 shadow-[0_0_40px_rgba(251,191,36,0.4)]">
        {/* Wheel */}
        <div
          ref={wheelRef}
          className="relative w-full h-full rounded-full overflow-hidden shadow-inner"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {PRIZES.map((prize, index) => {
              const startAngle = index * segmentAngle - 90;
              const endAngle = (index + 1) * segmentAngle - 90;
              
              const startRad = (startAngle * Math.PI) / 180;
              const endRad = (endAngle * Math.PI) / 180;
              
              const x1 = 50 + 50 * Math.cos(startRad);
              const y1 = 50 + 50 * Math.sin(startRad);
              const x2 = 50 + 50 * Math.cos(endRad);
              const y2 = 50 + 50 * Math.sin(endRad);
              
              const largeArcFlag = segmentAngle > 180 ? 1 : 0;
              
              const pathD = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
              
              const midAngle = ((startAngle + endAngle) / 2) * Math.PI / 180;
              const textX = 50 + 32 * Math.cos(midAngle);
              const textY = 50 + 32 * Math.sin(midAngle);
              const textRotation = (startAngle + endAngle) / 2 + 90;
              
              return (
                <g key={index}>
                  <path
                    d={pathD}
                    fill={prize.color}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="0.3"
                  />
                  <text
                    x={textX}
                    y={textY}
                    fill={prize.textColor}
                    fontSize="4"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                  >
                    {prize.label}
                  </text>
                </g>
              );
            })}
          </svg>
          
          {/* Center button */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-amber-400 shadow-lg flex items-center justify-center">
            <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-amber-400" />
          </div>
        </div>
      </div>
    </div>
  );
}