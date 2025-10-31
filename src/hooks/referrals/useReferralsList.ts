
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Referral } from "@/components/referrals/types";
import { safeGet, columnExists } from "@/utils/supabaseHelpers";

export function useReferralsList() {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);

  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      try {
        // First check if the required columns exist
        const { data: columnsData, error: columnsError } = await supabase
          .from('profiles')
          .select('*')
          .limit(1);
        
        if (columnsError) {
          console.error('Error checking columns:', columnsError);
          throw columnsError;
        }
        
        // Check if the referrals and referral_code columns exist
        const hasReferralsColumn = columnsData.length > 0 && 'referrals' in columnsData[0];
        const hasReferralCodeColumn = columnsData.length > 0 && 'referral_code' in columnsData[0];
        const hasInRankingColumn = columnsData.length > 0 && 'in_ranking' in columnsData[0];
        const hasJoinedRankingAtColumn = columnsData.length > 0 && 'joined_ranking_at' in columnsData[0];
        
        // Adjust the select query based on existing columns
        let selectQuery = 'id, user_id, full_name, avatar_url';
        if (hasReferralCodeColumn) selectQuery += ', referral_code';
        if (hasReferralsColumn) selectQuery += ', referrals';
        if (hasInRankingColumn) selectQuery += ', in_ranking';
        if (hasJoinedRankingAtColumn) selectQuery += ', joined_ranking_at';
        
        let query = supabase
          .from('profiles')
          .select(selectQuery);
        
        // Filtrar apenas perfis que estão participando do ranking
        if (hasInRankingColumn) {
          query = query.eq('in_ranking', true);
        }
        
        const { data: profileData, error } = await query;

        if (error) {
          console.error('Error fetching referrals:', error);
          toast({
            title: "Erro",
            description: "Não foi possível carregar os dados",
            variant: "destructive",
          });
          throw error;
        }

        if (!profileData) return [];
        
        // Transform data, handling potential missing columns
        const transformedData = profileData.map(profile => {
          return {
            id: safeGet(profile, 'id', ''),
            user_id: safeGet(profile, 'user_id', ''),
            full_name: safeGet(profile, 'full_name', ''),
            avatar_url: safeGet(profile, 'avatar_url', null),
            referral_code: hasReferralCodeColumn ? safeGet(profile, 'referral_code', '') : '',
            referrals: hasReferralsColumn ? safeGet(profile, 'referrals', 0) : 0,
            in_ranking: hasInRankingColumn ? safeGet(profile, 'in_ranking', false) : false,
            joined_ranking_at: hasJoinedRankingAtColumn ? safeGet(profile, 'joined_ranking_at', '') : ''
          } as Referral;
        });

        // Sort by referrals count (highest first)
        return transformedData.sort((a, b) => {
          if (b.referrals !== a.referrals) {
            return b.referrals - a.referrals;
          }
          return parseInt(a.referral_code || '0') - parseInt(b.referral_code || '0');
        });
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

  useEffect(() => {
    if (data) {
      setReferrals(data);
    }
  }, [data]);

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
            
            // Se o perfil saiu do ranking (in_ranking = false), removê-lo da lista
            if ('in_ranking' in payload.new && payload.new.in_ranking === false) {
              return updated.filter(r => r.id !== payload.new.id);
            }
            
            // Se o perfil entrou no ranking, adicioná-lo
            if ('in_ranking' in payload.new && payload.new.in_ranking === true && index === -1) {
              const newReferral: Referral = {
                id: payload.new.id,
                user_id: payload.new.user_id,
                full_name: payload.new.full_name || '',
                avatar_url: payload.new.avatar_url || null,
                referral_code: payload.new.referral_code || '',
                referrals: payload.new.referrals || 0,
                in_ranking: true,
                joined_ranking_at: payload.new.joined_ranking_at || ''
              };
              updated.push(newReferral);
              updated.sort((a, b) => b.referrals - a.referrals);
              return updated;
            }
            
            // Atualizar perfil existente
            if (index !== -1) {
              const referralsValue = 'referrals' in payload.new && payload.new.referrals !== undefined ? 
                payload.new.referrals : 0;
              
              updated[index] = { 
                ...updated[index], 
                referrals: referralsValue,
                full_name: payload.new.full_name || updated[index].full_name,
                avatar_url: payload.new.avatar_url || updated[index].avatar_url,
                referral_code: 'referral_code' in payload.new ? 
                  (payload.new.referral_code as string || updated[index].referral_code) : 
                  updated[index].referral_code,
                in_ranking: 'in_ranking' in payload.new ? 
                  payload.new.in_ranking : updated[index].in_ranking,
                joined_ranking_at: 'joined_ranking_at' in payload.new ? 
                  payload.new.joined_ranking_at : updated[index].joined_ranking_at
              };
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

  return {
    referrals,
    isLoading
  };
}
