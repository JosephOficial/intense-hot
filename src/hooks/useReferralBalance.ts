import { useState, useEffect } from 'react';
import { useUser } from '@supabase/auth-helpers-react';
import { supabase } from '@/integrations/supabase/client';

export function useReferralBalance() {
  const user = useUser();
  const [balance, setBalance] = useState<{
    available_balance_cents: number;
    total_earned_cents: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchBalance = async () => {
      const { data, error } = await supabase
        .from('creator_balances')
        .select('available_balance_cents, total_earned_cents')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!error && data) {
        setBalance(data);
      } else if (!data) {
        setBalance({ available_balance_cents: 0, total_earned_cents: 0 });
      }
      setLoading(false);
    };

    fetchBalance();

    // Realtime para atualizar saldo automaticamente
    const channel = supabase
      .channel('balance-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'creator_balances',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('💰 Balance updated in real-time:', payload.new);
          setBalance(payload.new as any);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  return { balance, loading };
}
