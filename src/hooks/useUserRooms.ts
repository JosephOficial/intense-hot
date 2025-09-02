import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface UserRoom {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  room_type: 'public' | 'private';
  creator_id: string;
  member_count: number;
  max_members: number;
  created_at: string;
  updated_at: string;
  is_admin?: boolean;
}

export interface CreateRoomData {
  name: string;
  description?: string;
  image_url?: string;
  room_type: 'public' | 'private';
}

export function useUserRooms() {
  const [rooms, setRooms] = useState<UserRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  const fetchUserRooms = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      console.log('Fetching rooms for user:', user.id);

      // Buscar salas onde o usuário é criador OU membro
      const { data: roomsData, error } = await supabase
        .from('user_rooms')
        .select(`
          *,
          room_members(role)
        `)
        .or(`creator_id.eq.${user.id},room_members.user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      console.log('Query result:', { roomsData, error });

      if (error) throw error;

      // Remover duplicatas (pode aparecer a mesma sala se o usuário for criador E membro)
      const uniqueRooms = roomsData?.filter((room, index, self) => 
        index === self.findIndex(r => r.id === room.id)
      ) || [];

      console.log('Unique rooms:', uniqueRooms);

      const formattedRooms: UserRoom[] = uniqueRooms.map(room => ({
        ...room,
        room_type: room.room_type as 'public' | 'private',
        // Se é criador da sala OU tem role de admin na room_members
        is_admin: room.creator_id === user.id || 
                  (room.room_members && room.room_members.length > 0 && room.room_members[0]?.role === 'admin')
      }));

      console.log('Formatted rooms:', formattedRooms);
      setRooms(formattedRooms);
    } catch (error) {
      console.error('Error fetching user rooms:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar suas salas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createRoom = useCallback(async (data: CreateRoomData) => {
    try {
      console.log('Starting room creation:', data);
      setCreating(true);
      const { data: { user } } = await supabase.auth.getUser();
      console.log('User authenticated:', user?.id);
      if (!user) throw new Error('Usuário não autenticado');

      // Verificar se o usuário já tem 2 salas
      console.log('Checking existing rooms for user:', user.id);
      const { data: existingRooms, error: countError } = await supabase
        .from('user_rooms')
        .select('id')
        .eq('creator_id', user.id);

      console.log('Existing rooms:', existingRooms, 'Error:', countError);
      if (countError) throw countError;

      if (existingRooms && existingRooms.length >= 2) {
        toast({
          title: "Limite atingido",
          description: "Você só pode criar até 2 salas",
          variant: "destructive",
        });
        return false;
      }

      console.log('Creating room with data:', { ...data, creator_id: user.id });
      const { data: newRoom, error } = await supabase
        .from('user_rooms')
        .insert({
          ...data,
          creator_id: user.id
        })
        .select()
        .single();

      console.log('Room created:', newRoom, 'Error:', error);
      if (error) throw error;

      // Adicionar o criador como admin da sala
      console.log('Adding creator as admin to room:', newRoom.id);
      const { error: memberError } = await supabase
        .from('room_members')
        .insert({
          room_id: newRoom.id,
          user_id: user.id,
          role: 'admin'
        });

      console.log('Admin role added, error:', memberError);
      if (memberError) {
        console.error('Error adding creator as admin:', memberError);
        // Não falha a operação, apenas loga o erro
      }

      console.log('Room creation successful, showing toast and refreshing');
      toast({
        title: "Sucesso",
        description: "Sala criada com sucesso!",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error creating room:', error);
      toast({
        title: "Erro",
        description: "Falha ao criar sala",
        variant: "destructive",
      });
      return false;
    } finally {
      setCreating(false);
    }
  }, [toast, fetchUserRooms]);

  const updateRoom = useCallback(async (roomId: string, data: Partial<CreateRoomData>) => {
    try {
      const { error } = await supabase
        .from('user_rooms')
        .update(data)
        .eq('id', roomId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Sala atualizada com sucesso!",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error updating room:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar sala",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchUserRooms]);

  const deleteRoom = useCallback(async (roomId: string) => {
    try {
      const { error } = await supabase
        .from('user_rooms')
        .delete()
        .eq('id', roomId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Sala excluída com sucesso!",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error deleting room:', error);
      toast({
        title: "Erro",
        description: "Falha ao excluir sala",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchUserRooms]);

  const leaveRoom = useCallback(async (roomId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('room_members')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Você saiu da sala",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error leaving room:', error);
      toast({
        title: "Erro",
        description: "Falha ao sair da sala",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchUserRooms]);

  useEffect(() => {
    fetchUserRooms();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('user_rooms_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_rooms'
      }, () => {
        fetchUserRooms();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_members'
      }, () => {
        fetchUserRooms();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchUserRooms]);

  return {
    rooms,
    loading,
    creating,
    createRoom,
    updateRoom,
    deleteRoom,
    leaveRoom,
    refetch: fetchUserRooms
  };
}