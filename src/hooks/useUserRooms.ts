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

      // Primeiro, buscar todos os grupos do usuário (criados por ele)
      const { data: createdRooms, error: createdError } = await supabase
        .from('user_rooms')
        .select('*')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (createdError) throw createdError;

      // Depois, buscar grupos onde ele é membro
      const { data: memberRooms, error: memberError } = await supabase
        .from('room_members')
        .select(`
          room_id,
          role,
          user_rooms(*)
        `)
        .eq('user_id', user.id);

      if (memberError) throw memberError;

      // Combinar os resultados
      const allRooms: UserRoom[] = [];
      
      // Adicionar grupos criados pelo usuário
      if (createdRooms) {
        createdRooms.forEach(room => {
          allRooms.push({
            ...room,
            room_type: room.room_type as 'public' | 'private',
            is_admin: true // É criador, então é admin
          });
        });
      }

      // Adicionar grupos onde é membro (evitar duplicatas)
      if (memberRooms) {
        memberRooms.forEach(memberRoom => {
          if (memberRoom.user_rooms && !allRooms.find(r => r.id === memberRoom.user_rooms.id)) {
            allRooms.push({
              ...memberRoom.user_rooms,
              room_type: memberRoom.user_rooms.room_type as 'public' | 'private',
              is_admin: memberRoom.role === 'admin'
            });
          }
        });
      }

      // Ordenar por data de criação
      allRooms.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setRooms(allRooms);
    } catch (error) {
      console.error('Error fetching user rooms:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar seus grupos",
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

      // Verificar se o usuário já tem 2 grupos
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
          description: "Você só pode criar até 2 grupos",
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

      // O trigger handle_room_creation() já adiciona automaticamente o criador como admin
      // Então não precisamos fazer isso manualmente aqui

      console.log('Room creation successful, showing toast and refreshing');
      toast({
        title: "Sucesso",
        description: "Grupo criado com sucesso!",
      });

      // Aguardar um pouco para o trigger processar antes de atualizar a lista
      setTimeout(() => {
        fetchUserRooms();
      }, 1000);
      return true;
    } catch (error) {
      console.error('Error creating room:', error);
      toast({
        title: "Erro",
        description: "Falha ao criar grupo",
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
        description: "Grupo atualizado com sucesso!",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error updating room:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar grupo",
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
        description: "Grupo excluído com sucesso!",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error deleting room:', error);
      toast({
        title: "Erro",
        description: "Falha ao excluir grupo",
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
        description: "Você saiu do grupo",
      });

      fetchUserRooms();
      return true;
    } catch (error) {
      console.error('Error leaving room:', error);
      toast({
        title: "Erro",
        description: "Falha ao sair do grupo",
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