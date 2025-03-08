
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";
import { useReferralCodeSubmit } from "@/hooks/referrals/useReferralCodeSubmit";

export function ReferralCodeForm() {
  const [referralCode, setReferralCode] = useState("");
  const { isSubmitting, submitReferralCode } = useReferralCodeSubmit();
  
  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await submitReferralCode(referralCode);
    
    if (success) {
      setReferralCode("");
      // Force the page to refresh to show updated rankings
      window.location.reload();
    }
  };
  
  return (
    <div className="mb-8 bg-black/30 rounded-lg p-4">
      <h2 className="text-xl font-bold text-white mb-4">Usar Código de Indicação</h2>
      <form onSubmit={handleCodeSubmit} className="flex space-x-2">
        <Input
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
          placeholder="Digite o código de indicação"
          className="bg-dark-lighter border-gray-700"
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 
            <RefreshCcw className="h-4 w-4 animate-spin" /> : 
            "Aplicar"}
        </Button>
      </form>
    </div>
  );
}
