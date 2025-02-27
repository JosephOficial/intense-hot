
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Referral {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  referrals: number;
}

interface ReferralGridProps {
  onJoinRanking?: () => void;
  showJoinButton?: boolean;
}

export function ReferralGrid({ onJoinRanking, showJoinButton }: ReferralGridProps) {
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

        // Transform data to ensure referrals field exists
        const transformedData = profileData?.map(profile => ({
          ...profile,
          referrals: hasReferralsColumn && 'referrals' in profile ? profile.referrals || 0 : 0
        })) || [];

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
            console.log("Current user profile:", data);
            // Create a user object with a default referrals value of 0
            const userWithReferrals = {
              ...data,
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

  // Add user to ranking when button is clicked
  const handleJoinRanking = async () => {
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

  // Automatically join ranking when button is hidden
  useEffect(() => {
    if (!showJoinButton && currentUser && !isAddingUser) {
      handleJoinRanking();
    }
  }, [showJoinButton, currentUser, onJoinRanking, isAddingUser]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-8rem)]">
      <div className="container mx-auto p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {referrals.map((referral, index) => (
            <Card 
              key={referral.id}
              className={`
                relative overflow-hidden bg-dark border-0
                before:absolute before:inset-0 before:bg-white/5 before:backdrop-blur-sm
                after:absolute after:inset-0 after:m-[1px] after:bg-dark after:rounded-lg
                transition-all duration-300 hover:scale-105
                ${index === 0 
                  ? 'shadow-[0_0_15px_rgba(255,255,255,0.5)] border-[1px] border-white/50' 
                  : 'shadow-lg'
                }
              `}
            >
              <CardContent className="relative z-10 p-4 flex flex-col items-center">
                <Avatar className="h-20 w-20 mb-4 ring-2 ring-white/20 ring-offset-2 ring-offset-dark">
                  <AvatarImage src={referral.avatar_url || undefined} alt={referral.full_name} />
                  <AvatarFallback className="bg-primary/20 text-primary">
                    {referral.full_name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <h3 className="font-bold text-sm text-center mb-2 text-white">
                  @{referral.full_name}
                </h3>
                <div className="bg-red-500 w-full py-1 rounded text-center">
                  <span className="text-sm font-bold text-white">
                    {referral.referrals} INDICAÇÕES
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
