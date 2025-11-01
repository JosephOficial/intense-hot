
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Referral } from "@/components/referrals/types";
import { safeGet, columnExists } from "@/utils/supabaseHelpers";
import { useReferralCode } from "./useReferralCode";

export function useCurrentUserReferral() {
  const [currentUser, setCurrentUser] = useState<Referral | null>(null);
  const { generateReferralCode, updateUserReferralCode } = useReferralCode();

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Check column existence first
          const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
          const hasReferralsColumn = await columnExists('profiles', 'referrals');
          const hasInRankingColumn = await columnExists('profiles', 'in_ranking');
          const hasJoinedRankingAtColumn = await columnExists('profiles', 'joined_ranking_at');
          
          // Adjust select query based on existing columns
          let selectQuery = 'id, user_id, full_name, avatar_url';
          if (hasReferralCodeColumn) selectQuery += ', referral_code';
          if (hasReferralsColumn) selectQuery += ', referrals';
          if (hasInRankingColumn) selectQuery += ', in_ranking';
          if (hasJoinedRankingAtColumn) selectQuery += ', joined_ranking_at';
          
          const { data, error } = await supabase
            .from('profiles')
            .select(selectQuery)
            .eq('user_id', user.id)
            .single();
            
          if (error) {
            if (process.env.NODE_ENV === 'development') {
              console.error('Error fetching current user profile:', error);
            }
            return;
          }
          
          if (data) {
            
            let referralCode = hasReferralCodeColumn && 'referral_code' in data 
              ? safeGet(data, 'referral_code', null) 
              : null;
            
            if (!referralCode && hasReferralCodeColumn) {
              referralCode = await generateReferralCode();
              if (referralCode) {
                await updateUserReferralCode(safeGet(data, 'id', ''), referralCode);
              }
            }
            
            const userWithReferrals: Referral = {
              id: safeGet(data, 'id', ''),
              user_id: safeGet(data, 'user_id', ''),
              full_name: safeGet(data, 'full_name', ''),
              avatar_url: safeGet(data, 'avatar_url', null),
              referral_code: referralCode || '',
              referrals: hasReferralsColumn && 'referrals' in data ? safeGet(data, 'referrals', 0) : 0,
              in_ranking: hasInRankingColumn && 'in_ranking' in data ? safeGet(data, 'in_ranking', false) : false,
              joined_ranking_at: hasJoinedRankingAtColumn && 'joined_ranking_at' in data ? safeGet(data, 'joined_ranking_at', '') : ''
            };
            
            setCurrentUser(userWithReferrals);
          }
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Error getting current user:', error);
        }
      }
    };
    
    getCurrentUser();
  }, []); // Remover dependências para evitar loops infinitos

  return {
    currentUser
  };
}
