import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface RoomRequest {
  id: string;
  room_id: string;
  user_id: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  profile?: {
    full_name: string;
    avatar_url?: string;
    username?: string;
  };
  room?: {
    name: string;
    image_url?: string;
  };
}

export interface RoomNotification {
  id: string;
  room_id: string;
  admin_id: string;
  request_id?: string;
  type: 'join_request' | 'member_left' | 'room_updated';
  message: string;
  read_at?: string;
  created_at: string;
}

export function useRoomRequests(roomId?: string) {
  const [requests, setRequests] = useState<RoomRequest[]>([]);
  const [notifications, setNotifications] = useState<RoomNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchRequests = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let query = supabase
        .from('room_requests')
        .select(`
          *,
          profiles(
            full_name,
            avatar_url,
            username
          ),
          user_rooms(
            name,
            image_url
          )
        `);

      if (roomId) {
        query = query.eq('room_id', roomId);
      } else {
        // Buscar pedidos dos grupos onde o usuário é admin
        const { data: userRooms } = await supabase
          .from('user_rooms')
          .select('id')
          .eq('creator_id', user.id);
        
        const roomIds = userRooms?.map(room => room.id) || [];
        if (roomIds.length > 0) {
          query = query.in('room_id', roomIds);
        } else {
          // Se não tem grupos, retorna vazio
          setRequests([]);
          setLoading(false);
          return;
        }
      }

      const { data, error } = await query
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedRequests: RoomRequest[] = data.map(request => ({
        ...request,
        status: request.status as 'pending' | 'approved' | 'rejected',
        profile: request.profiles as any,
        room: request.user_rooms as any
      }));

      setRequests(formattedRequests);
    } catch (error) {
      console.error('Error fetching room requests:', error);
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('room_notifications')
        .select('*')
        .eq('admin_id', user.id)
        .is('read_at', null)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setNotifications((data || []).map(notification => ({
        ...notification,
        type: notification.type as 'join_request' | 'member_left' | 'room_updated'
      })));
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, []);

  const requestToJoin = useCallback(async (roomId: string, message?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('room_requests')
        .insert({
          room_id: roomId,
          user_id: user.id,
          message: message || ''
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Pedido enviado! Aguarde a aprovação do administrador.",
      });

      return true;
    } catch (error) {
      console.error('Error requesting to join:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar pedido",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  const joinPublicRoom = useCallback(async (roomId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      // Verificar se o grupo não está cheio
      const { data: roomData, error: roomError } = await supabase
        .from('user_rooms')
        .select('member_count, max_members')
        .eq('id', roomId)
        .single();

      if (roomError) throw roomError;

      if (roomData.member_count >= roomData.max_members) {
        toast({
          title: "Grupo cheio",
          description: "O grupo já atingiu o limite máximo de membros",
          variant: "destructive",
        });
        return false;
      }

      const { error } = await supabase
        .from('room_members')
        .insert({
          room_id: roomId,
          user_id: user.id,
          role: 'member'
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Você entrou no grupo!",
      });

      return true;
    } catch (error) {
      console.error('Error joining public room:', error);
      toast({
        title: "Erro",
        description: "Falha ao entrar no grupo",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  const approveRequest = useCallback(async (requestId: string) => {
    try {
      // Buscar os dados do pedido
      const { data: requestData, error: requestError } = await supabase
        .from('room_requests')
        .select('room_id, user_id')
        .eq('id', requestId)
        .single();

      if (requestError) throw requestError;

      // Verificar se o grupo não está cheio
      const { data: roomData, error: roomError } = await supabase
        .from('user_rooms')
        .select('member_count, max_members')
        .eq('id', requestData.room_id)
        .single();

      if (roomError) throw roomError;

      if (roomData.member_count >= roomData.max_members) {
        toast({
          title: "Grupo cheio",
          description: "O grupo já atingiu o limite máximo de membros",
          variant: "destructive",
        });
        return false;
      }

      // Aprovar o pedido e adicionar como membro
      const { error: updateError } = await supabase
        .from('room_requests')
        .update({ status: 'approved' })
        .eq('id', requestId);

      if (updateError) throw updateError;

      const { error: memberError } = await supabase
        .from('room_members')
        .insert({
          room_id: requestData.room_id,
          user_id: requestData.user_id,
          role: 'member'
        });

      if (memberError) throw memberError;

      toast({
        title: "Sucesso",
        description: "Pedido aprovado!",
      });

      fetchRequests();
      return true;
    } catch (error) {
      console.error('Error approving request:', error);
      toast({
        title: "Erro",
        description: "Falha ao aprovar pedido",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchRequests]);

  const rejectRequest = useCallback(async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('room_requests')
        .update({ status: 'rejected' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Pedido rejeitado",
      });

      fetchRequests();
      return true;
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast({
        title: "Erro",
        description: "Falha ao rejeitar pedido",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchRequests]);

  const markNotificationAsRead = useCallback(async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('room_notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('id', notificationId);

      if (error) throw error;

      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, [fetchNotifications]);

  useEffect(() => {
    fetchRequests();
    fetchNotifications();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('room_requests_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_requests'
      }, () => {
        fetchRequests();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_notifications'
      }, () => {
        fetchNotifications();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRequests, fetchNotifications]);

  return {
    requests,
    notifications,
    loading,
    requestToJoin,
    joinPublicRoom,
    approveRequest,
    rejectRequest,
    markNotificationAsRead,
    refetch: fetchRequests
  };
}