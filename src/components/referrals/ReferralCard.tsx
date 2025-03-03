
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Referral } from "./types";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface ReferralCardProps {
  referral: Referral;
  isTopRanked: boolean;
  isCurrentUser?: boolean;
}

export function ReferralCard({ referral, isTopRanked, isCurrentUser = false }: ReferralCardProps) {
  const { toast } = useToast();
  const [referralFeatureAvailable, setReferralFeatureAvailable] = useState(false);

  useEffect(() => {
    checkReferralFeature();
  }, []);

  const checkReferralFeature = async () => {
    try {
      const { data, error } = await supabase.rpc('check_column_exists', { 
        table_name: 'profiles', 
        column_name: 'referral_code' 
      });
      
      if (!error && data) {
        setReferralFeatureAvailable(true);
      }
    } catch (error) {
      console.warn('Could not check if referral feature is available:', error);
    }
  };

  const copyReferralCode = () => {
    if (referral.referral_code) {
      navigator.clipboard.writeText(referral.referral_code);
      toast({
        title: "Código copiado!",
        description: "Código de indicação copiado para a área de transferência",
      });
    }
  };

  return (
    <Card 
      className={`
        relative overflow-hidden bg-dark border-0
        before:absolute before:inset-0 before:bg-white/5 before:backdrop-blur-sm
        after:absolute after:inset-0 after:m-[1px] after:bg-dark after:rounded-lg
        transition-all duration-300 hover:scale-105
        ${isTopRanked 
          ? 'shadow-[0_0_15px_rgba(255,255,255,0.5)] border-[1px] border-white/50' 
          : 'shadow-lg'}
        ${isCurrentUser 
          ? 'border-[1px] border-primary/50 shadow-[0_0_15px_rgba(234,56,76,0.5)]' 
          : ''}
      `}
    >
      <CardContent className="relative z-10 p-4 flex flex-col items-center">
        <Avatar className="h-20 w-20 mb-4 ring-2 ring-white/20 ring-offset-2 ring-offset-dark">
          <AvatarImage src={referral.avatar_url || undefined} alt={referral.full_name} />
          <AvatarFallback className="bg-primary/20 text-primary">
            {referral.full_name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <h3 className="font-bold text-sm text-center mb-2 text-white">
          @{referral.full_name}
        </h3>
        <div className="bg-red-500 w-full py-1 rounded text-center mb-2">
          <span className="text-sm font-bold text-white">
            {referral.referrals} INDICAÇÕES
          </span>
        </div>
        
        {isCurrentUser && referralFeatureAvailable && referral.referral_code && (
          <div className="mt-2 w-full">
            <div className="flex items-center justify-between bg-black/30 rounded p-2 text-xs">
              <span className="text-gray-300 truncate mr-1">
                {referral.referral_code}
              </span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-5 w-5 text-gray-400 hover:text-primary" 
                onClick={copyReferralCode}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-[10px] text-gray-400 mt-1 text-center">
              Seu código de indicação
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
