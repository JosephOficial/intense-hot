
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Referral } from "@/components/referrals/types";
import { checkColumnExists } from "@/utils/referralUtils";

export function useFetchReferrals() {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);

  // Fetch referral data
  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      try {
        // First check if the columns exist
        const columnsExist = await checkColumnExists('referral_code');
        
        // Get all profiles
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('*');

        if (error) {
          console.error('Error fetching referrals:', error);
          throw error;
        }

        // If we don't have profile data, return empty array
        if (!profileData || profileData.length === 0) return [];
        
        // Transform data to ensure referrals field exists and only include profiles that have opted in
        const transformedData = profileData
          .filter(profile => {
            // Only include profiles that have opted into the ranking system
            return (profile as any).ranking_participant === true;
          })
          .map(profile => {
            return {
              id: profile.id || "",
              user_id: profile.user_id || "",
              full_name: profile.full_name || "",
              avatar_url: profile.avatar_url || null,
              referral_code: (profile as any).referral_code || "",
              referrals: (profile as any).referrals !== undefined ? (profile as any).referrals : 0
            } as Referral;
          });

        // Sort by referrals count (will be 0 for all if column doesn't exist yet)
        return transformedData.sort((a, b) => b.referrals - a.referrals);
      } catch (error) {
        console.error('Error in referrals query:', error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar os dados de referências",
          variant: "destructive",
        });
        return [];
      }
    }
  });

  // Update referrals state when data is loaded
  useEffect(() => {
    if (data) {
      setReferrals(data);
    }
  }, [data]);

  // Set up real-time subscription to referral changes
  useEffect(() => {
    const subscription = supabase
      .channel('referral_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles'
        },
        (payload) => {
          setReferrals(current => {
            const updated = [...current];
            const index = updated.findIndex(r => r.id === payload.new.id);
            if (index !== -1) {
              // Ensure referrals value exists
              const referralsValue = (payload.new as any).referrals !== undefined ? 
                (payload.new as any).referrals : 0;
              
              updated[index] = { 
                ...updated[index], 
                ...payload.new,
                referrals: referralsValue
              } as Referral;
              updated.sort((a, b) => b.referrals - a.referrals);
            }
            return updated;
          });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { referrals, isLoading };
}
