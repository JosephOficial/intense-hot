
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Referral } from "./types";

interface ReferralCardProps {
  referral: Referral;
  isTopRanked: boolean;
}

export function ReferralCard({ referral, isTopRanked }: ReferralCardProps) {
  return (
    <Card 
      className={`
        relative overflow-hidden bg-dark border-0
        before:absolute before:inset-0 before:bg-white/5 before:backdrop-blur-sm
        after:absolute after:inset-0 after:m-[1px] after:bg-dark after:rounded-lg
        transition-all duration-300 hover:scale-105
        ${isTopRanked 
          ? 'shadow-[0_0_15px_rgba(255,255,255,0.5)] border-[1px] border-white/50' 
          : 'shadow-lg'
        }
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
        <div className="bg-red-500 w-full py-1 rounded text-center">
          <span className="text-sm font-bold text-white">
            {referral.referrals} INDICAÇÕES
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
