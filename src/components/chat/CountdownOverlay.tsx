import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CountdownOverlayProps {
  onComplete: () => void;
  startFrom?: number;
}

export function CountdownOverlay({ onComplete, startFrom = 9 }: CountdownOverlayProps) {
  const [count, setCount] = useState(startFrom);

  useEffect(() => {
    if (count === 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setCount(count - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="relative flex items-center justify-center"
        >
          {/* Outer circle */}
          <div className="absolute w-48 h-48 rounded-full border-8 border-primary/20" />
          
          {/* Inner circle with gradient */}
          <div className="relative w-40 h-40 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-2xl">
            <span className="text-7xl font-bold text-white">
              {count}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
