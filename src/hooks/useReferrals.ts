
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
        // Check if the referrals column exists
        const { data: columnsData, error: columnsError } = await supabase
          .from('profiles')
          .select('*')
          .limit(1);
        
        if (columnsError) {
          console.error('Error checking columns:', columnsError);
          throw columnsError;
        }
        
        // Determine if we need to use a different column or default value
        const hasReferralsColumn = columnsData.length > 0 && 'referrals' in columnsData[0];
        
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('id, user_id, full_name, avatar_url' + (hasReferralsColumn ? ', referrals' : ''));

        if (error) {
          console.error('Error fetching referrals:', error);
          toast({
            title: "Erro",
            description: "Não foi possível carregar os dados",
            variant: "destructive",
          });
          throw error;
        }

        // Make sure profileData is an array before proceeding
        if (!profileData || !Array.isArray(profileData)) {
          console.error('Profile data is not an array:', profileData);
          return [];
        }

        // Transform data to ensure referrals field exists
        const transformedData = profileData.map(profile => {
          // Ensure profile is a valid object with required fields
          if (profile && typeof profile === 'object' && 'id' in profile) {
            return {
              id: profile.id || '',
              user_id: profile.user_id || '',
              full_name: profile.full_name || '',
              avatar_url: profile.avatar_url || '',
              // Ensure referrals property exists with a default value
              referrals: hasReferralsColumn && 'referrals' in profile ? 
                (typeof profile.referrals === 'number' ? profile.referrals : 0) : 0
            };
          }
          return null;
        }).filter(Boolean) as Referral[]; // Filter out any null values

        // Sort by referrals count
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
              // Ensure referrals value exists and payload.new is valid
              if (payload.new && typeof payload.new === 'object') {
                const referralsValue = 'referrals' in payload.new && 
                  payload.new.referrals !== undefined ? 
                  payload.new.referrals : 0;
                
                updated[index] = { 
                  ...updated[index], 
                  id: payload.new.id || updated[index].id,
                  user_id: payload.new.user_id || updated[index].user_id,
                  full_name: payload.new.full_name || updated[index].full_name,
                  avatar_url: payload.new.avatar_url || updated[index].avatar_url,
                  referrals: referralsValue
                };
                updated.sort((a, b) => b.referrals - a.referrals);
              }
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
          
          if (data && typeof data === 'object' && 'id' in data) {
            console.log("Current user profile:", data);
            // Create a user object with a default referrals value of 0
            const userWithReferrals: Referral = {
              id: data.id || '',
              user_id: data.user_id || '',
              full_name: data.full_name || '',
              avatar_url: data.avatar_url || '',
              referrals: 0 // Default value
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
        console.log("Adding user to referrals:", currentUser);
        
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
