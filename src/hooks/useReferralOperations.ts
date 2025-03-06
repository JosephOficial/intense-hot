
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { createSafeProfileObject, safeUpdateProfile } from "@/utils/supabaseHelpers";

export function useReferralOperations() {
  const { toast } = useToast();

  const generateReferralCode = async (): Promise<string> => {
    try {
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
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1);
          
        if (queryError || !data || data.length === 0) {
          return '01';
        }
        
        // Try to get referral_code, handle if it doesn't exist in types
        let highestCode = '00';
        try {
          // @ts-ignore - This property may not exist in TypeScript but exists in DB
          highestCode = data[0].referral_code || '00';
        } catch (e) {
          console.error('Error accessing referral_code:', e);
        }
        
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
      // Use safe update to avoid TypeScript errors
      const { error } = await safeUpdateProfile(supabase, userId, { 
        referral_code: referralCode 
      });
      
      if (error) {
        console.error('Error updating referral code:', error);
        toast({
          title: "Erro",
          description: "Não foi possível atualizar o código de referência",
          variant: "destructive",
        });
        throw error;
      }
      
      toast({
        title: "Sucesso",
        description: "Código de referência atualizado com sucesso",
      });
    } catch (error) {
      console.error('Error in updateUserReferralCode:', error);
    }
  };

  const incrementReferralCount = async (userId: string) => {
    try {
      // First get the current profile to get current count
      const { data: profile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (fetchError) throw fetchError;
      
      // Create safe profile object with missing columns
      const safeProfile = createSafeProfileObject(profile);
      
      // Increment the referrals count
      const currentCount = safeProfile.referrals || 0;
      
      // Update with incremented count
      const { error: updateError } = await safeUpdateProfile(
        supabase, 
        userId, 
        { referrals: currentCount + 1 }
      );
      
      if (updateError) throw updateError;
      
      return true;
    } catch (error) {
      console.error('Error incrementing referral count:', error);
      return false;
    }
  };

  return {
    generateReferralCode,
    updateUserReferralCode,
    incrementReferralCount
  };
}
