import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Share2, Gift, Percent, Crown, Star, RotateCcw, X, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface PrizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  prize: string | null;
}

const getPrizeIcon = (prize: string) => {
  if (prize.includes("diversão")) return <Sparkles className="w-12 h-12" />;
  if (prize.includes("OFF")) return <Percent className="w-12 h-12" />;
  if (prize.includes("Acesso")) return <Crown className="w-12 h-12" />;
  if (prize.includes("Grátis") || prize.includes("Conteúdo")) return <Star className="w-12 h-12" />;
  if (prize.includes("Brinde")) return <Gift className="w-12 h-12" />;
  if (prize.includes("Tentando")) return <RotateCcw className="w-12 h-12" />;
  return <Gift className="w-12 h-12" />;
};

const isWinningPrize = (prize: string) => {
  return !prize.toLowerCase().includes("tentando") && !prize.toLowerCase().includes("diversão");
};

const isJustForFun = (prize: string) => {
  return prize.toLowerCase().includes("diversão");
};

export function PrizeModal({ isOpen, onClose, prize }: PrizeModalProps) {
  if (!prize) return null;

  const isWinner = isWinningPrize(prize);
  const isFunSpin = isJustForFun(prize);

  const shareWhatsApp = () => {
    const text = encodeURIComponent(`🎰 Ganhei ${prize} na Roleta da Sorte! 🎉 Venha tentar sua sorte também!`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const shareInstagram = () => {
    const text = `🎰 Ganhei ${prize} na Roleta da Sorte! 🎉 Tente sua sorte também!`;
    navigator.clipboard.writeText(text);
    toast.success("Texto copiado! Cole no Instagram");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-white/10 max-w-sm mx-auto">
        <DialogTitle className="sr-only">Resultado do Giro</DialogTitle>
        
        <div className="text-center py-6">
          {/* Icon with animation */}
          <div className={`
            mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6
            ${isWinner 
              ? 'bg-gradient-to-br from-amber-500 to-yellow-600 text-black animate-bounce' 
              : isFunSpin
                ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                : 'bg-gray-700 text-gray-400'
            }
            shadow-lg
          `}>
            {getPrizeIcon(prize)}
          </div>

          {/* Result text */}
          {isFunSpin ? (
            <>
              <h2 className="text-2xl font-bold text-purple-400 mb-2">
                🎮 Giro por Diversão! 🎮
              </h2>
              <p className="text-gray-300 mb-2">
                Foi divertido, né?
              </p>
              <p className="text-sm text-gray-400 mb-6">
                Volte amanhã para ganhar prêmios reais! 🎁
              </p>
            </>
          ) : isWinner ? (
            <>
              <h2 className="text-2xl font-bold text-amber-400 mb-2">
                🎉 PARABÉNS! 🎉
              </h2>
              <p className="text-xl text-white font-semibold mb-1">
                Você ganhou:
              </p>
              <p className="text-3xl font-bold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent mb-6">
                {prize}
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-gray-300 mb-2">
                Não foi dessa vez...
              </h2>
              <p className="text-gray-400 mb-6">
                Tente novamente, você ainda tem giros!
              </p>
            </>
          )}

          {/* Share buttons (only for winners) */}
          {isWinner && (
            <div className="space-y-3">
              <p className="text-sm text-gray-400 mb-3">
                Compartilhe sua sorte:
              </p>
              
              <Button
                onClick={shareWhatsApp}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Compartilhar no WhatsApp
              </Button>
              
              <Button
                onClick={shareInstagram}
                variant="outline"
                className="w-full border-pink-500/50 text-pink-400 hover:bg-pink-500/10"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Copiar para Instagram
              </Button>
            </div>
          )}

          {/* Close button */}
          <Button
            onClick={onClose}
            variant="ghost"
            className="mt-6 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4 mr-2" />
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
