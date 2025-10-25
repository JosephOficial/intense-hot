import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';
import { useToast } from '@/hooks/use-toast';

export interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  rejected_at: string | null;
  sender_profile?: {
    full_name: string;
    avatar_url: string | null;
    username: string;
  };
}

export function useFriendRequests() {
  const user = useUser();
  const { toast } = useToast();
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingRequests = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
  const { data: requests, error } = await supabase
    .from('friend_requests')
    .select('*')
    .eq('receiver_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  
  // Fetch sender profiles separately
  const senderIds = requests?.map(r => r.sender_id) || [];
  const { data: profiles } = await supabase
    .from('profiles')
    .select('user_id, full_name, avatar_url, username')
    .in('user_id', senderIds);
  
  // Merge data
  const data = requests?.map(request => ({
    ...request,
    sender_profile: profiles?.find(p => p.user_id === request.sender_id)
  }));

      setPendingRequests((data as any) || []);
    } catch (error: any) {
      console.error('Error fetching friend requests:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar as solicitações',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  const sendFriendRequest = useCallback(async (receiverId: string) => {
    if (!user) return false;

    try {
      // Verifica antes se já existe uma solicitação pendente enviada
      const { data: existing, error: existingError } = await supabase
        .from('friend_requests')
        .select('id, status')
        .eq('sender_id', user.id)
        .eq('receiver_id', receiverId)
        .maybeSingle();

      if (existingError && existingError.code !== 'PGRST116') {
        throw existingError;
      }

      if (existing) {
        if (existing.status === 'accepted') {
          // Já são amigos, retornar sucesso silenciosamente
          return true;
        }
        
        if (existing.status === 'pending') {
          toast({
            title: 'AGUARDE SER ACEITO',
            description: 'Sua solicitação já foi enviada.',
          });
          return true;
        }
      }

      const { data: insertedRequest, error } = await supabase
        .from('friend_requests')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          status: 'pending',
        })
        .select('status')
        .single();

      if (error) {
        // Tratamento para violação de chave única (duplicado)
        if (error.code === '23505' || /duplicate key value/i.test(error.message)) {
          toast({
            title: 'AGUARDE SER ACEITO',
            description: 'Sua solicitação já foi enviada.',
          });
          return true;
        } else {
          throw error;
        }
      }

      // Verificar se foi aceito automaticamente (trigger de solicitação mútua)
      // Aguardar um pouco para o trigger processar
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const { data: updatedRequest } = await supabase
        .from('friend_requests')
        .select('status')
        .eq('sender_id', user.id)
        .eq('receiver_id', receiverId)
        .single();

      if (updatedRequest?.status === 'accepted') {
        toast({
          title: '✨ Solicitação Aceita Automaticamente!',
          description: 'Vocês já podem conversar agora!',
        });
        return 'auto-accepted' as any;
      }

      toast({
        title: 'Solicitação enviada',
        description: 'Aguarde ser aceito.',
      });
      return true;
    } catch (error: any) {
      console.error('Error sending friend request:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível enviar a solicitação',
        variant: 'destructive',
      });
      return false;
    }
  }, [user, toast]);

  const acceptRequest = useCallback(async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'accepted' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: 'Solicitação aceita',
        description: 'Agora vocês podem conversar',
      });

      await fetchPendingRequests();
      return true;
    } catch (error: any) {
      console.error('Error accepting request:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível aceitar a solicitação',
        variant: 'destructive',
      });
      return false;
    }
  }, [toast, fetchPendingRequests]);

  const rejectRequest = useCallback(async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'rejected' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: 'Solicitação recusada',
        description: 'O usuário não poderá enviar nova solicitação por 60 dias',
      });

      await fetchPendingRequests();
      return true;
    } catch (error: any) {
      console.error('Error rejecting request:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível recusar a solicitação',
        variant: 'destructive',
      });
      return false;
    }
  }, [toast, fetchPendingRequests]);

  const checkFriendship = useCallback(async (otherUserId: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .select('status')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
        .eq('status', 'accepted')
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      return !!data;
    } catch (error: any) {
      console.error('Error checking friendship:', error);
      return false;
    }
  }, [user]);

  const hasPendingSentRequest = useCallback(async (otherUserId: string): Promise<boolean> => {
    if (!user) return false;
    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .select('id')
        .eq('sender_id', user.id)
        .eq('receiver_id', otherUserId)
        .eq('status', 'pending')
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      return !!data;
    } catch (error: any) {
      console.error('Error checking pending request:', error);
      return false;
    }
  }, [user]);

  useEffect(() => {
    fetchPendingRequests();
  }, [fetchPendingRequests]);

  // Realtime subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('friend_requests_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'friend_requests',
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchPendingRequests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchPendingRequests]);

  return {
    pendingRequests,
    loading,
    sendFriendRequest,
    acceptRequest,
    rejectRequest,
    checkFriendship,
    hasPendingSentRequest,
    refetch: fetchPendingRequests,
  };
}
