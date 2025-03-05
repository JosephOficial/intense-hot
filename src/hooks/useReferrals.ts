import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Referral } from "@/components/referrals/types";

export function useReferrals() {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [currentUser, setCurrentUser] = useState<Referral | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      try {
        const { data: columnsData, error: columnsError } = await supabase
          .from('profiles')
          .select('*')
          .limit(1);
        
        if (columnsError) {
          console.error('Error checking columns:', columnsError);
          throw columnsError;
        }
        
        const hasReferralsColumn = columnsData.length > 0 && 'referrals' in columnsData[0];
        
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('id, user_id, full_name, avatar_url, referral_code' + (hasReferralsColumn ? ', referrals' : ''));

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
        
        const transformedData = profileData.map(profile => ({
          id: profile.id,
          user_id: profile.user_id,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
          referral_code: profile.referral_code || '00',
          referrals: hasReferralsColumn && profile && 'referrals' in profile ? profile.referrals || 0 : 0
        })) as Referral[];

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
                ...payload.new,
                referrals: referralsValue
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
          const { data, error } = await supabase
            .from('profiles')
            .select('id, user_id, full_name, avatar_url, referral_code, referrals')
            .eq('user_id', user.id)
            .single();
            
          if (error) {
            console.error('Error fetching current user profile:', error);
            return;
          }
          
          if (data) {
            console.log("Current user profile:", data);
            
            if (!data.referral_code) {
              const referralCode = await generateReferralCode();
              await updateUserReferralCode(data.id, referralCode);
              data.referral_code = referralCode;
            }
            
            const userWithReferrals = {
              ...data,
              referrals: data.referrals || 0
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
        
        const highestCode = data[0].referral_code;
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
      const { error } = await supabase
        .from('profiles')
        .update({ referral_code: referralCode })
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
