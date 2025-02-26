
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
  referral_code: string;
  referral_count: number;
  avatar_url: string | null;
  full_name: string;
}

export function ReferralGrid() {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);

  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, user_id, referral_code, referral_count, avatar_url, full_name')
        .order('referral_count', { ascending: false });

      if (error) {
        toast({
          title: "Erro",
          description: "Não foi possível carregar os dados",
          variant: "destructive",
        });
        throw error;
      }

      return data as Referral[];
    }
  });

  useEffect(() => {
    if (data) {
      setReferrals(data);
    }
  }, [data]);

  // Subscribe to changes in referral counts
  useEffect(() => {
    const subscription = supabase
      .channel('referral_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: 'referral_count=gt.0'
        },
        (payload) => {
          setReferrals(current => {
            const updated = [...current];
            const index = updated.findIndex(r => r.id === payload.new.id);
            if (index !== -1) {
              updated[index] = { ...updated[index], ...payload.new };
              // Re-sort the array
              updated.sort((a, b) => b.referral_count - a.referral_count);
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {referrals.map((referral, index) => (
            <Card 
              key={referral.id}
              className={`${
                index === 0 ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
              }`}
            >
              <CardContent className="p-4 flex flex-col items-center">
                <Avatar className="h-20 w-20 mb-2">
                  <AvatarImage src={referral.avatar_url || undefined} alt={referral.full_name} />
                  <AvatarFallback>{referral.full_name.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <h3 className="font-semibold text-sm text-center mb-1">{referral.full_name}</h3>
                <span className="text-xs text-muted-foreground mb-2">Código: {referral.referral_code}</span>
                <div className="bg-primary/10 px-3 py-1 rounded-full">
                  <span className="text-sm font-medium text-primary">
                    {referral.referral_count} indicações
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

