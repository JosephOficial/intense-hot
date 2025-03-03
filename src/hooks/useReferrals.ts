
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

  // Fetch referral data
  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      try {
        // First check if the columns exist
        const { error: checkError } = await supabase.rpc('check_column_exists', { 
          table_name: 'profiles', 
          column_name: 'referral_code' 
        });
        
        // If there's an error, the function might not exist, so we'll just proceed and handle errors
        
        // Get all profiles
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('id, user_id, full_name, avatar_url');

        if (error) {
          console.error('Error fetching referrals:', error);
          throw error;
        }

        // If we don't have profile data, return empty array
        if (!profileData || profileData.length === 0) return [];
        
        // Transform data to ensure referrals field exists
        // Since the columns might not exist yet in the DB, we'll add default values
        const transformedData = profileData.map(profile => ({
          id: profile.id || "",
          user_id: profile.user_id || "",
          full_name: profile.full_name || "",
          avatar_url: profile.avatar_url,
          referral_code: 'referral_code' in profile ? profile.referral_code : generateReferralCode(profile.id),
          referrals: 'referrals' in profile ? profile.referrals || 0 : 0
        })) as Referral[];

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

  // Get current user profile
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, user_id, full_name, avatar_url')
            .eq('user_id', user.id)
            .single();
            
          if (error) {
            console.error('Error fetching current user profile:', error);
            return;
          }
          
          if (data) {
            // Create a user object with default values for missing fields
            const userWithDefaults: Referral = {
              id: data.id,
              user_id: data.user_id,
              full_name: data.full_name,
              avatar_url: data.avatar_url,
              referral_code: 'referral_code' in data ? data.referral_code : generateReferralCode(data.id),
              referrals: 'referrals' in data ? data.referrals || 0 : 0
            };
            
            // Check if the user has a referral code, if not, generate and save one
            if (!('referral_code' in data) || !data.referral_code) {
              const referralCode = generateReferralCode(data.id);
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

  // Generate a unique referral code
  const generateReferralCode = (userId: string): string => {
    // Generate a number between 0 and 100000000000
    const randomPart = Math.floor(Math.random() * 100000000000);
    // Pad with leading zeros to ensure it starts with 00 if small number
    return randomPart.toString().padStart(12, '0');
  };

  // Update user's referral code in the database
  const updateUserReferralCode = async (userId: string, referralCode: string) => {
    try {
      // Try to update, but handle the case where the column doesn't exist yet
      await supabase
        .from('profiles')
        .update({ referral_code: referralCode })
        .eq('id', userId);
    } catch (error) {
      console.error('Error in updateUserReferralCode:', error);
      // Don't throw, as the column might not exist yet
    }
  };

  // Handle joining ranking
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
      // Check if user is already in the list
      const userExists = referrals.some(r => r.user_id === currentUser.user_id);
      
      if (!userExists) {
        // Add current user to the referrals list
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
