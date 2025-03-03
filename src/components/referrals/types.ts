
export interface Referral {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  referrals: number;
  referral_code?: string;
}

export interface ReferralGridProps {
  onJoinRanking?: () => void;
  showJoinButton?: boolean;
}
