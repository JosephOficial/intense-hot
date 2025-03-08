
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Referral } from "@/components/referrals/types";
import { safeGet, createSafeProfileObject, columnExists } from "@/utils/supabaseHelpers";

export function useReferrals() {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [currentUser, setCurrentUser] = useState<Referral | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);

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
        
        // Adjust the select query based on existing columns
        let selectQuery = 'id, user_id, full_name, avatar_url';
        if (hasReferralCodeColumn) selectQuery += ', referral_code';
        if (hasReferralsColumn) selectQuery += ', referrals';
        
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select(selectQuery);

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
            referrals: hasReferralsColumn ? safeGet(profile, 'referrals', 0) : 0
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
            if (index !== -1) {
              const referralsValue = 'referrals' in payload.new && payload.new.referrals !== undefined ? 
                payload.new.referrals : 0;
              
              updated[index] = { 
                ...updated[index], 
                referrals: referralsValue,
                // Safely update other fields
                full_name: payload.new.full_name || updated[index].full_name,
                avatar_url: payload.new.avatar_url || updated[index].avatar_url,
                referral_code: 'referral_code' in payload.new ? payload.new.referral_code : updated[index].referral_code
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

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Check column existence first
          const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
          const hasReferralsColumn = await columnExists('profiles', 'referrals');
          
          // Adjust select query based on existing columns
          let selectQuery = 'id, user_id, full_name, avatar_url';
          if (hasReferralCodeColumn) selectQuery += ', referral_code';
          if (hasReferralsColumn) selectQuery += ', referrals';
          
          const { data, error } = await supabase
            .from('profiles')
            .select(selectQuery)
            .eq('user_id', user.id)
            .single();
            
          if (error) {
            console.error('Error fetching current user profile:', error);
            return;
          }
          
          if (data) {
            console.log("Current user profile:", data);
            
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
              referrals: hasReferralsColumn && 'referrals' in data ? safeGet(data, 'referrals', 0) : 0
            };
            
            setCurrentUser(userWithReferrals);
          }
        }
      } catch (error) {
        console.error('Error getting current user:', error);
      }
    };
    
    getCurrentUser();
  }, []);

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
          
        if (queryError || !data || data.length === 0 || !data[0].referral_code) {
          return '01';
        }
        
        const highestCode = safeGet(data[0], 'referral_code', '00');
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

  const handleJoinRanking = async (onJoinRanking?: () => void) => {
    if (!currentUser) {
      console.error('Cannot join ranking: Current user not found');
      toast({
        title: "Erro",
        description: "Não foi possível adicionar você ao ranking. Tente novamente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAddingUser(true);
    
    try {
      const userExists = referrals.some(r => r.user_id === currentUser.user_id);
      
      if (!userExists) {
        console.log("Adding user to referrals:", currentUser);
        
        setReferrals(prev => {
          const updated = [...prev, currentUser];
          return updated.sort((a, b) => b.referrals - a.referrals);
        });
        
        toast({
          title: "Sucesso!",
          description: "Você foi adicionado ao ranking de indicações!",
          variant: "default",
        });
      } else {
        console.log("User already exists in referrals list");
        toast({
          title: "Informação",
          description: "Você já está participando do ranking!",
          variant: "default",
        });
      }
      
      if (onJoinRanking) {
        onJoinRanking();
      }
    } catch (error) {
      console.error('Error joining ranking:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar você ao ranking",
        variant: "destructive",
      });
    } finally {
      setIsAddingUser(false);
    }
  };

  return {
    referrals,
    isLoading,
    currentUser,
    isAddingUser,
    handleJoinRanking
  };
}
