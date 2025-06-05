
import { supabase } from "@/integrations/supabase/client";
import { safeGet, columnExists } from "@/utils/supabaseHelpers";

export function useReferralCode() {
  const generateReferralCode = async (): Promise<string> => {
    try {
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      
      if (!hasReferralCodeColumn) {
        console.error('referral_code column does not exist');
        return '00';
      }
      
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.error('Error counting profiles:', error);
        return '00';
      }
      
      if (count === 0 || count === 1) {
        return '00';
      } else {
        const { data, error: queryError } = await supabase
          .from('profiles')
          .select('referral_code')
          .order('referral_code', { ascending: false })
          .limit(1);
          
        if (queryError || !data || data.length === 0) {
          return '01';
        }
        
        // Safely get referral_code with null check
        const firstItem = data[0];
        const highestCode = firstItem && typeof firstItem === 'object' && 'referral_code' in firstItem 
          ? safeGet(firstItem, 'referral_code', '00')
          : '00';
          
        if (!highestCode || !highestCode.match(/^\d+$/)) {
          return '01';
        }
        
        const codeNumber = parseInt(highestCode, 10);
        const nextCode = (codeNumber + 1).toString().padStart(2, '0');
        return nextCode;
      }
    } catch (error) {
      console.error('Error generating sequential code:', error);
      return '00';
    }
  };

  const updateUserReferralCode = async (userId: string, referralCode: string) => {
    try {
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      
      if (!hasReferralCodeColumn) {
        console.error('Cannot update referral_code: column does not exist');
        return;
      }
      
      // Use the column-aware update method
      const updateData: Record<string, any> = {
        referral_code: referralCode
      };
      
      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId);
      
      if (error) {
        console.error('Error updating referral code:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error in updateUserReferralCode:', error);
    }
  };

  return {
    generateReferralCode,
    updateUserReferralCode
  };
}
