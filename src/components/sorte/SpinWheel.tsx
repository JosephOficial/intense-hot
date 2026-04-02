import { useEffect, useState, useRef, useCallback } from "react";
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
  onSpinStart?: () => void;
  hasFreeSpin: boolean;
}

export function SpinWheel({ isSpinning, onSpinEnd, onSpinStart, hasFreeSpin }: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const wheelRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // Drag tracking
  const dragStartAngle = useRef(0);
  const startRotation = useRef(0);
  const lastAngle = useRef(0);
  const velocity = useRef(0);
  const lastTime = useRef(0);
  const velocityHistory = useRef<number[]>([]);

  // Get angle from center of wheel to pointer
  const getAngleFromCenter = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  }, []);

  // Generate tick sound using Web Audio API
  const playTickSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.value = 800 + Math.random() * 400;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.05);
    } catch (e) {
      // Audio not supported
    }
  }, []);

  // Play epic victory sound
  const playVictorySound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      
      notes.forEach((freq, index) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.frequency.value = freq;
        oscillator.type = 'triangle';
        
        const startTime = ctx.currentTime + index * 0.12;
        gainNode.gain.setValueAtTime(0.2, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.4);
      });
      
      // Add shimmer effect
      setTimeout(() => {
        const shimmer = ctx.createOscillator();
        const shimmerGain = ctx.createGain();
        shimmer.connect(shimmerGain);
        shimmerGain.connect(ctx.destination);
        shimmer.frequency.value = 2093.00;
        shimmer.type = 'sine';
        shimmerGain.gain.setValueAtTime(0.15, ctx.currentTime);
        shimmerGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        shimmer.start(ctx.currentTime);
        shimmer.stop(ctx.currentTime + 0.5);
      }, 600);
    } catch (e) {
      // Audio not supported
    }
  }, []);

  // Calculate prize from final rotation
  const calculatePrize = useCallback((finalRotation: number) => {
    const segmentAngle = 360 / PRIZES.length;
    // Normalize rotation to 0-360
    const normalizedRotation = ((finalRotation % 360) + 360) % 360;
    // The pointer is at the top (0 degrees), calculate which segment it points to
    const prizeIndex = Math.floor((360 - normalizedRotation + segmentAngle / 2) / segmentAngle) % PRIZES.length;
    return PRIZES[prizeIndex];
  }, []);

  // Start spinning animation with velocity
  const startSpinAnimation = useCallback((initialVelocity: number) => {
    if (isAnimating) return;
    
    // Need minimum velocity to trigger spin
    const minVelocity = 5;
    if (Math.abs(initialVelocity) < minVelocity) return;
    
    onSpinStart?.();
    setIsAnimating(true);
    
    // Calculate extra spin based on velocity (more velocity = more rotations)
    const velocityFactor = Math.min(Math.abs(initialVelocity) / 10, 8);
    const extraRotations = (3 + velocityFactor) * 360;
    const direction = initialVelocity > 0 ? 1 : -1;
    
    // Prize selection - if no free spin, always land on "Fique Tentando"
    let prizeIndex: number;
    if (hasFreeSpin) {
      prizeIndex = Math.floor(Math.random() * PRIZES.length);
    } else {
      // Find a "Fique Tentando" segment
      prizeIndex = PRIZES.findIndex(p => p.label.toLowerCase().includes("tentando"));
      if (prizeIndex === -1) prizeIndex = 1; // fallback
    }
    
    const segmentAngle = 360 / PRIZES.length;
    const prizeAngle = prizeIndex * segmentAngle;
    const randomOffset = Math.random() * (segmentAngle * 0.6) + (segmentAngle * 0.2);
    
    const spinAmount = extraRotations + (360 - prizeAngle - randomOffset);
    const finalRotation = rotation + spinAmount * direction;
    
    // Start tick sounds
    let tickDelay = 40;
    const maxDelay = 400;
    const totalDuration = 5500;
    let elapsed = 0;
    
    const tick = () => {
      if (elapsed < totalDuration) {
        playTickSound();
        elapsed += tickDelay;
        tickDelay = Math.min(tickDelay * 1.04, maxDelay);
        tickIntervalRef.current = setTimeout(tick, tickDelay);
      }
    };
    tick();
    
    setRotation(finalRotation);
    
    // End animation
    setTimeout(() => {
      if (tickIntervalRef.current) {
        clearTimeout(tickIntervalRef.current);
      }
      
      // Only play victory sound if has free spin and won
      if (hasFreeSpin && !PRIZES[prizeIndex].label.toLowerCase().includes("tentando")) {
        playVictorySound();
      }
      
      onSpinEnd(PRIZES[prizeIndex].label);
      setIsAnimating(false);
    }, 6000);
  }, [isAnimating, rotation, onSpinStart, onSpinEnd, playTickSound, playVictorySound, hasFreeSpin]);

  // Handle drag start
  const handleDragStart = useCallback((clientX: number, clientY: number) => {
    if (isAnimating || isSpinning) return;
    
    setIsDragging(true);
    const angle = getAngleFromCenter(clientX, clientY);
    dragStartAngle.current = angle;
    startRotation.current = rotation;
    lastAngle.current = angle;
    lastTime.current = Date.now();
    velocityHistory.current = [];
  }, [isAnimating, isSpinning, rotation, getAngleFromCenter]);

  // Handle drag move
  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    
    const currentAngle = getAngleFromCenter(clientX, clientY);
    let deltaAngle = currentAngle - lastAngle.current;
    
    // Handle angle wrapping
    if (deltaAngle > 180) deltaAngle -= 360;
    if (deltaAngle < -180) deltaAngle += 360;
    
    const newRotation = rotation + deltaAngle;
    setRotation(newRotation);
    
    // Calculate velocity
    const now = Date.now();
    const dt = now - lastTime.current;
    if (dt > 0) {
      const currentVelocity = deltaAngle / dt * 16; // Normalize to ~60fps
      velocityHistory.current.push(currentVelocity);
      if (velocityHistory.current.length > 5) {
        velocityHistory.current.shift();
      }
    }
    
    lastAngle.current = currentAngle;
    lastTime.current = now;
    
    // Play tick sound occasionally while dragging
    if (Math.abs(deltaAngle) > 5) {
      playTickSound();
    }
  }, [isDragging, rotation, getAngleFromCenter, playTickSound]);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    // Calculate average velocity from history
    if (velocityHistory.current.length > 0) {
      const avgVelocity = velocityHistory.current.reduce((a, b) => a + b, 0) / velocityHistory.current.length;
      velocity.current = avgVelocity;
      
      // If velocity is high enough, start spinning
      if (Math.abs(avgVelocity) > 3) {
        startSpinAnimation(avgVelocity);
      }
    }
  }, [isDragging, startSpinAnimation]);

  // Mouse events
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    handleDragStart(e.clientX, e.clientY);
  }, [handleDragStart]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    handleDragMove(e.clientX, e.clientY);
  }, [handleDragMove]);

  const handleMouseUp = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  // Touch events
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleDragStart(touch.clientX, touch.clientY);
  }, [handleDragStart]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleDragMove(touch.clientX, touch.clientY);
  }, [handleDragMove]);

  const handleTouchEnd = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  // Global mouse events
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Handle button-triggered spin (legacy support)
  useEffect(() => {
    if (isSpinning && !isAnimating) {
      startSpinAnimation(20); // Default velocity for button spin
    }
  }, [isSpinning, isAnimating, startSpinAnimation]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (tickIntervalRef.current) {
        clearTimeout(tickIntervalRef.current);
      }
    };
  }, []);

  const segmentAngle = 360 / PRIZES.length;

  return (
    <div 
      ref={containerRef}
      className={`relative w-72 h-72 md:w-80 md:h-80 ${!isAnimating ? 'cursor-grab' : ''} ${isDragging ? 'cursor-grabbing' : ''}`}
    >
      {/* Pointer */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-lg" />
        <Zap className="absolute -top-7 left-1/2 -translate-x-1/2 w-4 h-4 text-amber-400" />
      </div>

      {/* Drag hint */}
      {!isAnimating && !isDragging && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-amber-400/60 text-xs whitespace-nowrap animate-pulse">
          👆 Arraste para girar {!hasFreeSpin && '(por diversão)'}
        </div>
      )}

      {/* Outer ring glow */}
      <div 
        className={`absolute inset-0 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 p-1 shadow-[0_0_40px_rgba(251,191,36,0.4)] ${isDragging ? 'shadow-[0_0_60px_rgba(251,191,36,0.6)]' : ''} transition-shadow`}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Wheel */}
        <div
          ref={wheelRef}
          className="relative w-full h-full rounded-full overflow-hidden shadow-inner select-none"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isAnimating ? 'transform 6s cubic-bezier(0.15, 0.70, 0.08, 1.0)' : isDragging ? 'none' : 'transform 0.1s ease-out',
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none">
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
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-amber-400 shadow-lg flex items-center justify-center pointer-events-none">
            <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-amber-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
