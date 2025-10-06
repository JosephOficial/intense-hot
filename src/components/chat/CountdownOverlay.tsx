import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CountdownOverlayProps {
  onComplete: () => void;
  startFrom?: number;
}

export function CountdownOverlay({ onComplete, startFrom = 9 }: CountdownOverlayProps) {
  const [count, setCount] = useState(startFrom);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Função para tocar o beep
  const playBeep = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass();
      }
      
      const audioContext = audioContextRef.current;
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  useEffect(() => {
    if (count === 0) {
      onComplete();
      return;
    }

    // Tocar beep a cada segundo
    playBeep();

    const timer = setTimeout(() => {
      setCount(count - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4" style={{ isolation: 'isolate' }}>
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait">
          <motion.div
            key={count}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center space-y-6 sm:space-y-8"
          >
            {/* Outer circle - Responsivo */}
            <div className="absolute w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-full border-4 sm:border-6 md:border-8 border-primary/20" />
            
            {/* Inner circle with gradient - Responsivo */}
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-2xl">
              <span className="text-6xl sm:text-7xl md:text-8xl font-bold text-white">
                {count}
              </span>
            </div>

            {/* Mensagem de aviso - Responsivo */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center px-4 max-w-sm"
            >
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-red-500 uppercase tracking-wide mb-2">
                ⚠️ ATENÇÃO ⚠️
              </p>
              <p className="text-base sm:text-lg md:text-xl font-semibold text-white leading-tight">
                TODAS AS MENSAGENS DESSA SALA SERÃO APAGADAS
              </p>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
