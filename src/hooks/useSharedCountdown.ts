import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface CountdownState {
  showCountdown: boolean;
  remainingTime: number;
}

export function useSharedCountdown(roomId: string) {
  const [countdownState, setCountdownState] = useState<CountdownState>({
    showCountdown: false,
    remainingTime: 0,
  });

  // Iniciar countdown (apenas para admins)
  const startCountdown = useCallback(async () => {
    try {
      // Desativar countdowns anteriores desta sala
      await supabase
        .from('room_countdowns')
        .update({ is_active: false })
        .eq('room_id', roomId)
        .eq('is_active', true);

      // Criar novo countdown
      const { error } = await supabase
        .from('room_countdowns')
        .insert({
          room_id: roomId,
          duration_seconds: 9,
          is_active: true,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Erro ao iniciar countdown:', error);
    }
  }, [roomId]);

  // Escutar mudanças no countdown via realtime
  useEffect(() => {
    console.log('[useSharedCountdown] Iniciando subscription para sala:', roomId);

    // Verificar se há countdown ativo para esta sala
    const checkActiveCountdown = async () => {
      const { data, error } = await supabase
        .from('room_countdowns')
        .select('*')
        .eq('room_id', roomId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Erro ao verificar countdown:', error);
        return;
      }

      if (data) {
        const startTime = new Date(data.started_at).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        const remaining = Math.max(0, data.duration_seconds - elapsed);

        if (remaining > 0) {
          console.log('[useSharedCountdown] Countdown ativo encontrado:', remaining, 'segundos restantes');
          setCountdownState({
            showCountdown: true,
            remainingTime: remaining,
          });
        }
      }
    };

    checkActiveCountdown();

    // Subscription para novos countdowns
    const channel = supabase
      .channel(`countdown_${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'room_countdowns',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          console.log('[useSharedCountdown] Novo countdown iniciado:', payload);
          const newCountdown = payload.new as any;
          
          if (newCountdown.is_active) {
            setCountdownState({
              showCountdown: true,
              remainingTime: newCountdown.duration_seconds,
            });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'room_countdowns',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          console.log('[useSharedCountdown] Countdown atualizado:', payload);
          const updatedCountdown = payload.new as any;
          
          if (!updatedCountdown.is_active) {
            setCountdownState({
              showCountdown: false,
              remainingTime: 0,
            });
          }
        }
      )
      .subscribe();

    return () => {
      console.log('[useSharedCountdown] Cleanup subscription');
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  // Atualizar countdown localmente (decrementar a cada segundo)
  useEffect(() => {
    if (!countdownState.showCountdown || countdownState.remainingTime <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setCountdownState((prev) => {
        const newRemaining = prev.remainingTime - 1;
        
        if (newRemaining <= 0) {
          return {
            showCountdown: false,
            remainingTime: 0,
          };
        }
        
        return {
          ...prev,
          remainingTime: newRemaining,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdownState.showCountdown, countdownState.remainingTime]);

  // Esconder countdown manualmente
  const hideCountdown = useCallback(async () => {
    try {
      await supabase
        .from('room_countdowns')
        .update({ is_active: false })
        .eq('room_id', roomId)
        .eq('is_active', true);

      setCountdownState({
        showCountdown: false,
        remainingTime: 0,
      });
    } catch (error) {
      console.error('Erro ao esconder countdown:', error);
    }
  }, [roomId]);

  return {
    showCountdown: countdownState.showCountdown,
    remainingTime: countdownState.remainingTime,
    startCountdown,
    hideCountdown,
  };
}
