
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
        let columnsExist = false;
        try {
          const { data, error } = await supabase.rpc('check_column_exists', { 
            table_name: 'profiles', 
            column_name: 'referral_code' 
          });
          
          if (!error && data) {
            columnsExist = true;
          }
        } catch (error) {
          console.warn('Could not check if referral feature is available:', error);
        }
        
        // Get all profiles
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('id, user_id, full_name, avatar_url, referral_code, referrals');

        if (error) {
          console.error('Error fetching referrals:', error);
          throw error;
        }

        // If we don't have profile data, return empty array
        if (!profileData || profileData.length === 0) return [];
        
        // Transform data to ensure referrals field exists
        const transformedData = profileData.map(profile => {
          return {
            id: profile.id || "",
            user_id: profile.user_id || "",
            full_name: profile.full_name || "",
            avatar_url: profile.avatar_url || null,
            referral_code: profile.referral_code || generateSequentialCode(),
            referrals: profile.referrals || 0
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
              const referralsValue = payload.new.referrals !== undefined ? 
                payload.new.referrals : 0;
              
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

  // Get current user profile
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
            // Create a user object with default values for missing fields
            const userWithDefaults: Referral = {
              id: data.id || "",
              user_id: data.user_id || "",
              full_name: data.full_name || "",
              avatar_url: data.avatar_url || null,
              referral_code: data.referral_code || await generateSequentialCode(),
              referrals: data.referrals || 0
            };
            
            // Check if the user has a referral code, if not, generate and save one
            if (!data.referral_code) {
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

  // Generate a sequential referral code
  const generateSequentialCode = async (): Promise<string> => {
    try {
      // Try to use the Supabase function to get next code
      const { data, error } = await supabase.rpc('get_next_referral_code');
      
      if (!error && data) {
        return data;
      } else {
        // Fallback to random code if function doesn't exist yet
        return generateRandomCode();
      }
    } catch (error) {
      console.warn("Could not get sequential code, using random:", error);
      return generateRandomCode();
    }
  };

  // Fallback: Generate a random referral code
  const generateRandomCode = (): string => {
    // Generate a number between 0 and 99
    const randomPart = Math.floor(Math.random() * 100);
    // Pad with leading zeros to ensure it's 2 digits
    return randomPart.toString().padStart(2, '0');
  };

  // Update user's referral code in the database
  const updateUserReferralCode = async (userId: string, referralCode: string) => {
    try {
      // Try to update, but handle the case where the column doesn't exist yet
      const { error } = await supabase
        .from('profiles')
        .update({ referral_code: referralCode })
        .eq('id', userId);
        
      if (error) {
        console.warn('Error updating referral code:', error);
      }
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
