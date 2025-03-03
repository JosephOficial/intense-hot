
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Referral } from "@/components/referrals/types";
import { generateSequentialCode, updateUserReferralCode } from "@/utils/referralUtils";

export function useCurrentUserReferral() {
  const [currentUser, setCurrentUser] = useState<Referral | null>(null);

  // Get current user profile
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();
            
          if (error) {
            console.error('Error fetching current user profile:', error);
            return;
          }
          
          if (data) {
            // Create a user object with default values for missing fields
            const userWithDefaults: Referral = {
              id: data.id || "",
              user_id: data.user_id || "",
              full_name: data.full_name || "",
              avatar_url: data.avatar_url || null,
              referral_code: (data as any).referral_code || await generateSequentialCode(),
              referrals: (data as any).referrals !== undefined ? (data as any).referrals : 0
            };
            
            // Check if the user has a referral code, if not, generate and save one
            if (!(data as any).referral_code) {
              const referralCode = await generateSequentialCode();
              try {
                await updateUserReferralCode(data.id, referralCode);
                userWithDefaults.referral_code = referralCode;
              } catch (error) {
                // The column might not exist yet, so log but don't throw
                console.error('Could not update referral code, column might not exist yet:', error);
              }
            }
            
            setCurrentUser(userWithDefaults);
          }
        }
      } catch (error) {
        console.error('Error getting current user:', error);
      }
    };
    
    getCurrentUser();
  }, []);

  return { currentUser };
}
