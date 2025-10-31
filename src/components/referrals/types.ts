
export interface Referral {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  referrals: number;
  referral_code?: string;
  in_ranking?: boolean;
  joined_ranking_at?: string;
}

export interface ReferralGridProps {
  onJoinRanking?: () => void;
  showJoinButton?: boolean;
}
