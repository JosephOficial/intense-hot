import { useState } from "react";
import { Lock, Crown } from "lucide-react";
import { PremiumDialog } from "@/components/PremiumDialog";

interface PremiumBlurOverlayProps {
  onPaymentSuccess: () => void;
}

export function PremiumBlurOverlay({ onPaymentSuccess }: PremiumBlurOverlayProps) {
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);

  return (
    <>
      {/* Blur overlay covering the chat content */}
      <div className="absolute inset-0 z-30 pointer-events-none" style={{ top: '144px' }}>
        <div className="w-full h-full backdrop-blur-[2px] bg-black/0" />
      </div>

      {/* Small banner at top */}
      <div className="absolute left-0 right-0 z-40" style={{ top: '144px' }}>
        <button
          onClick={() => setShowPremiumDialog(true)}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500/90 to-orange-500/90 px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
        >
          <Lock className="w-4 h-4" />
          <span>Sala Premium — Toque para desbloquear</span>
          <Crown className="w-4 h-4" />
        </button>
      </div>

      <PremiumDialog
        open={showPremiumDialog}
        onOpenChange={setShowPremiumDialog}
        onSuccess={onPaymentSuccess}
      />
    </>
  );
}
