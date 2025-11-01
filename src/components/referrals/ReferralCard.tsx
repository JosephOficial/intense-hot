import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Referral } from "./types";
import { Button } from "@/components/ui/button";
import { Copy, X } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ReferralCardProps {
  referral: Referral;
  isTopRanked: boolean;
  isCurrentUser?: boolean;
  onLeaveRanking?: () => void;
}

export function ReferralCard({ referral, isTopRanked, isCurrentUser = false, onLeaveRanking }: ReferralCardProps) {
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleProfileClick = () => {
    navigate(`/perfil/${referral.user_id}`);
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
        transition-all duration-300 
        ${isTopRanked 
          ? 'shadow-[0_0_15px_rgba(255,255,255,0.5)] border-[1px] border-white/50' 
          : 'shadow-lg'}
        ${isCurrentUser 
          ? 'border-[1px] border-white/30 shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
          : ''}
        hover:scale-105 hover:border-white hover:shadow-[0_0_20px_rgba(255,255,255,0.7)]
        active:shadow-[0_0_25px_rgba(255,255,255,0.9)]
      `}
    >
      {isCurrentUser && onLeaveRanking && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-20 h-6 w-6 rounded-full bg-red-500/80 hover:bg-red-600 text-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-dark border-white/20">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">
                Sair do Ranking de Indicações?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-gray-300">
                Você será removido do ranking, mas suas indicações continuarão sendo contabilizadas no seu perfil.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="bg-white/10 text-white hover:bg-white/20 border-white/20">
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={onLeaveRanking}
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                Sim, sair do ranking
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      
      <CardContent className="relative z-10 p-4 flex flex-col items-center">
        <Avatar 
          className="h-20 w-20 mb-4 ring-2 ring-white/20 ring-offset-2 ring-offset-dark cursor-pointer hover:ring-primary transition-all"
          onClick={handleProfileClick}
        >
          <AvatarImage src={referral.avatar_url || undefined} alt={referral.full_name} />
          <AvatarFallback className="bg-white/10 text-white">
            {referral.full_name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <h3 
          className="font-bold text-sm text-center mb-2 text-white cursor-pointer hover:text-primary transition-colors"
          onClick={handleProfileClick}
        >
          @{referral.full_name}
        </h3>
        <div className="bg-white/10 backdrop-blur-sm w-full py-1 rounded text-center mb-2 hover:bg-white/20">
          <span className="text-sm font-bold text-white">
            {referral.referrals} INDICAÇÕES
          </span>
        </div>
        
        {isCurrentUser && referral.referral_code && (
          <div className="mt-2 w-full">
            <div className="flex items-center justify-between bg-black/30 rounded p-2 text-xs">
              <span className="text-gray-300 truncate mr-1">
                {referral.referral_code}
              </span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-5 w-5 text-gray-400 hover:text-white" 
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
