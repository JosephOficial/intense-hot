import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface RoomMember {
  id: string;
  room_id: string;
  user_id: string;
  role: 'admin' | 'member';
  joined_at: string;
  profile?: {
    full_name: string;
    avatar_url?: string;
    username?: string;
  };
}

export function useRoomMembers(roomId: string) {
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchMembers = useCallback(async () => {
    if (!roomId) return;

    try {
      const { data, error } = await supabase
        .from('room_members')
        .select(`
          *,
          profiles(
            full_name,
            avatar_url,
            username
          )
        `)
        .eq('room_id', roomId)
        .order('joined_at', { ascending: true });

      if (error) throw error;

      const formattedMembers: RoomMember[] = data.map(member => ({
        ...member,
        role: member.role as 'admin' | 'member',
        profile: member.profiles as any
      }));

      setMembers(formattedMembers);
    } catch (error) {
      console.error('Error fetching room members:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar membros do grupo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [roomId, toast]);

  const addMember = useCallback(async (userId: string) => {
    try {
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
          user_id: userId,
          role: 'member'
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro adicionado com sucesso!",
      });

      fetchMembers();
      return true;
    } catch (error) {
      console.error('Error adding member:', error);
      toast({
        title: "Erro",
        description: "Falha ao adicionar membro",
        variant: "destructive",
      });
      return false;
    }
  }, [roomId, toast, fetchMembers]);

  const removeMember = useCallback(async (userId: string) => {
    try {
      const { error } = await supabase
        .from('room_members')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro removido com sucesso!",
      });

      fetchMembers();
      return true;
    } catch (error) {
      console.error('Error removing member:', error);
      toast({
        title: "Erro",
        description: "Falha ao remover membro",
        variant: "destructive",
      });
      return false;
    }
  }, [roomId, toast, fetchMembers]);

  const promoteToAdmin = useCallback(async (userId: string) => {
    try {
      const { error } = await supabase
        .from('room_members')
        .update({ role: 'admin' })
        .eq('room_id', roomId)
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro promovido a administrador!",
      });

      fetchMembers();
      return true;
    } catch (error) {
      console.error('Error promoting member:', error);
      toast({
        title: "Erro",
        description: "Falha ao promover membro",
        variant: "destructive",
      });
      return false;
    }
  }, [roomId, toast, fetchMembers]);

  useEffect(() => {
    fetchMembers();

    // Subscribe to real-time updates
    const channel = supabase
      .channel(`room_members_${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_members',
        filter: `room_id=eq.${roomId}`
      }, () => {
        fetchMembers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMembers]);

  return {
    members,
    loading,
    addMember,
    removeMember,
    promoteToAdmin,
    refetch: fetchMembers
  };
}