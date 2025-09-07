
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { columnExists, safeGet, safeUpdateProfile } from "@/utils/supabaseHelpers";

export function useReferralOperations() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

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
        return '00'; // First user gets 00
      } else {
        // For subsequent users, get the highest code and increment
        const { data, error: queryError } = await supabase
          .from('profiles')
          .select('referral_code')
          .order('referral_code', { ascending: false })
          .limit(1);
          
        if (queryError || !data || data.length === 0) {
          return '01'; // Start with 01 if no previous codes
        }
        
        const highestCode = safeGet(data[0], 'referral_code', '00');
        if (!highestCode || !highestCode.match(/^\d+$/)) {
          return '01'; // If format is unexpected, start with 01
        }
        
        // Parse the code and increment
        const codeNumber = parseInt(highestCode, 10);
        const nextCode = (codeNumber + 1).toString().padStart(2, '0');
        return nextCode;
      }
    } catch (error) {
      console.error('Error generating sequential code:', error);
      return '00'; // Default if anything goes wrong
    }
  };

  const applyReferralCode = async (code: string, userId: string) => {
    setLoading(true);
    
    try {
      // Check if columns exist
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      const hasReferralsColumn = await columnExists('profiles', 'referrals');
      const hasReferredByColumn = await columnExists('profiles', 'referred_by');
      
      if (!hasReferralCodeColumn) {
        toast({
          title: "Erro",
          description: "Sistema de indicações não está disponível no momento",
          variant: "destructive",
        });
        return false;
      }
      
      // Find the referrer using the code - using fetch to avoid TypeScript issues
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      
      const response = await fetch(
        `${supabaseUrl}/rest/v1/profiles?referral_code=eq.${code}&select=id,referrals`, 
        {
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      const referrerData = await response.json();
      
      if (!response.ok || !referrerData || referrerData.length === 0) {
        toast({
          title: "Erro",
          description: "Código de indicação inválido",
          variant: "destructive",
        });
        return false;
      }
        const referrerRecord = referrerData[0];
      // Check if user has already used a referral code
      if (hasReferredByColumn) {
        const { data: currentProfile, error: profileError } = await supabase
          .from('profiles')
          .select('referred_by')
          .eq('user_id', userId)
          .single();
        
        if (profileError) {
          toast({
            title: "Erro",
            description: "Erro ao verificar seu perfil",
            variant: "destructive",
          });
          return false;
        }
        
        const referredBy = safeGet(currentProfile, 'referred_by', null);
        if (referredBy) {
          toast({
            title: "Informação",
            description: "Você já usou um código de indicação anteriormente",
            variant: "default",
          });
          return false;
        }
      }
      
      // Update the referrer's referral count if the column exists
      if (hasReferralsColumn) {
        const referrerId = safeGet(referrerRecord, 'id', '');
        const currentReferrals = safeGet(referrerRecord, 'referrals', 0);
        const newReferralCount = currentReferrals + 1;
        
        if (referrerId) {
          await safeUpdateProfile(referrerId, { 
            referrals: newReferralCount 
          });
        }
      }
      
      // Mark current user as referred if column exists
      if (hasReferredByColumn) {
        const referrerId = safeGet(referrerRecord, 'id', '');
        if (referrerId) {
          await safeUpdateProfile(userId, { 
            referred_by: referrerId 
          });
        }
      }
      
      toast({
        title: "Sucesso!",
        description: "Código de indicação aplicado com sucesso!",
      });
      
      return true;
    } catch (error) {
      console.error('Error applying referral code:', error);
      toast({
        title: "Erro",
        description: "Erro ao processar o código de indicação",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    generateReferralCode,
    applyReferralCode,
    loading
  };
}
