import { useState, useEffect } from "react";
import { SpinWheel } from "@/components/sorte/SpinWheel";
import { PrizeModal } from "@/components/sorte/PrizeModal";
import { ConfettiEffect } from "@/components/sorte/ConfettiEffect";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Dices, Sparkles } from "lucide-react";

const SPINS_DATE_KEY = "dailySpinsDate";
const SPINS_COUNT_KEY = "dailySpinsCount";
const MAX_DAILY_SPINS = 10;

export default function Sorte() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [remainingSpins, setRemainingSpins] = useState(MAX_DAILY_SPINS);
  const [wonPrize, setWonPrize] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  const hasFreeSpin = remainingSpins > 0;

  useEffect(() => {
    checkCanSpin();
  }, []);

  const checkCanSpin = () => {
    const savedDate = localStorage.getItem(SPINS_DATE_KEY);
    const savedCount = localStorage.getItem(SPINS_COUNT_KEY);
    const today = new Date().toDateString();

    if (!savedDate || savedDate !== today) {
      // New day, reset spins
      localStorage.setItem(SPINS_DATE_KEY, today);
      localStorage.setItem(SPINS_COUNT_KEY, "0");
      setRemainingSpins(MAX_DAILY_SPINS);
    } else {
      const usedSpins = parseInt(savedCount || "0");
      const remaining = MAX_DAILY_SPINS - usedSpins;
      setRemainingSpins(remaining);
    }
  };

  const recordSpin = () => {
    const currentCount = parseInt(localStorage.getItem(SPINS_COUNT_KEY) || "0");
    const newCount = currentCount + 1;
    localStorage.setItem(SPINS_COUNT_KEY, newCount.toString());

    const remaining = MAX_DAILY_SPINS - newCount;
    setRemainingSpins(remaining);
  };

  const handleSpinStart = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setWonPrize(null);
  };

  const handleSpin = () => {
    handleSpinStart();
  };

  const handleSpinEnd = (prize: string) => {
    setIsSpinning(false);
    
    // Se não tem giro grátis, é só por diversão
    if (!hasFreeSpin) {
      setWonPrize("Apenas por diversão!");
      setTimeout(() => setShowModal(true), 500);
      return;
    }
    
    // Giro com prêmio real
    setWonPrize(prize);
    recordSpin();
    
    // Show confetti for winning prizes
    if (!prize.toLowerCase().includes("tentando")) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
    
    setTimeout(() => setShowModal(true), 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 relative overflow-hidden pb-24">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-transparent to-transparent" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      
      {showConfetti && <ConfettiEffect />}
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent tracking-wider">
              ROLETA DO GIRO
            </h1>
            <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
          </div>
          <p className="text-gray-400 text-sm md:text-base">
            Gire e descubra seu prêmio especial
          </p>
        </div>

        {/* Wheel Container */}
        <div className="relative mb-8">
          {/* Glow effect behind wheel */}
          <div className={`absolute inset-0 bg-gradient-to-r from-amber-500/30 via-yellow-500/30 to-amber-500/30 rounded-full blur-2xl transition-opacity duration-500 ${isSpinning ? 'opacity-100 animate-pulse' : 'opacity-50'}`} />
          
          {/* Glass container */}
          <div className="relative bg-white/5 backdrop-blur-xl rounded-3xl p-6 md:p-8 border border-white/10 shadow-2xl">
            <SpinWheel 
              isSpinning={isSpinning} 
              onSpinEnd={handleSpinEnd}
              onSpinStart={handleSpinStart}
              hasFreeSpin={hasFreeSpin}
            />
          </div>
        </div>

        {/* Spin Button */}
        <Button
          onClick={handleSpin}
          disabled={isSpinning}
          className={`
            relative px-12 py-6 text-xl font-bold rounded-full
            transition-all duration-300 transform
            ${!isSpinning 
              ? hasFreeSpin 
                ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 hover:from-amber-400 hover:via-yellow-400 hover:to-amber-400 text-black hover:scale-105 shadow-[0_0_30px_rgba(245,158,11,0.5)]'
                : 'bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 hover:from-purple-400 hover:via-pink-400 hover:to-purple-400 text-white hover:scale-105 shadow-[0_0_30px_rgba(168,85,247,0.5)]'
              : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }
          `}
        >
          <Dices className={`w-6 h-6 mr-2 ${isSpinning ? 'animate-spin' : ''}`} />
          {isSpinning ? 'GIRANDO...' : hasFreeSpin ? 'GIRAR!' : 'GIRAR POR DIVERSÃO'}
        </Button>

        {/* Status message */}
        {!hasFreeSpin && !isSpinning && (
          <p className="mt-4 text-purple-400/80 text-center animate-pulse">
            🎉 Giros esgotados! Gire por diversão! 🎉
          </p>
        )}

        {hasFreeSpin && !isSpinning && (
          <p className="mt-4 text-gray-500 text-sm">
            Você tem {remainingSpins} {remainingSpins === 1 ? 'giro disponível' : 'giros disponíveis'} hoje
          </p>
        )}
      </div>

      {/* Prize Modal */}
      <PrizeModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        prize={wonPrize}
      />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}