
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

  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('id, user_id, full_name, avatar_url, referrals')
        .order('referrals', { ascending: false });

      if (error) {
        toast({
          title: "Erro",
          description: "Não foi possível carregar os dados",
          variant: "destructive",
        });
        throw error;
      }

      return profileData || [];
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
          table: 'profiles',
          filter: 'referrals=gt.0'
        },
        (payload) => {
          setReferrals(current => {
            const updated = [...current];
            const index = updated.findIndex(r => r.id === payload.new.id);
            if (index !== -1) {
              updated[index] = { ...updated[index], ...payload.new };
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
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, user_id, full_name, avatar_url, referrals')
          .eq('user_id', user.id)
          .single();
          
        if (error) {
          console.error('Error fetching current user profile:', error);
          return;
        }
        
        setCurrentUser(data);
      }
    };
    
    getCurrentUser();
  }, []);

  const handleJoinRanking = async () => {
    if (!currentUser) return;
    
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
    }
    
    if (onJoinRanking) {
      onJoinRanking();
    }
  };

  useEffect(() => {
    if (!showJoinButton && currentUser && onJoinRanking) {
      handleJoinRanking();
    }
  }, [showJoinButton, currentUser, onJoinRanking]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-4rem)]">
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
