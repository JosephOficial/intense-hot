import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface UserGroup {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  is_private: boolean;
  creator_id: string;
  member_count: number;
  max_members: number;
  created_at: string;
  updated_at: string;
  is_admin?: boolean;
}

export interface CreateGroupData {
  name: string;
  description?: string;
  image_url?: string;
  is_private: boolean;
}

export function useUserGroups() {
  const [groups, setGroups] = useState<UserGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  const fetchUserGroups = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Buscar grupos criados pelo usuário
      const { data: createdGroups, error: createdError } = await supabase
        .from('user_groups')
        .select('*')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (createdError) throw createdError;

      // Buscar grupos onde é membro
      const { data: memberGroups, error: memberError } = await supabase
        .from('group_members')
        .select(`
          group_id,
          role,
          user_groups(*)
        `)
        .eq('user_id', user.id);

      if (memberError) throw memberError;

      // Combinar os resultados
      const allGroups: UserGroup[] = [];
      
      // Adicionar grupos criados pelo usuário
      if (createdGroups) {
        createdGroups.forEach(group => {
          allGroups.push({
            ...group,
            is_admin: true
          });
        });
      }

      // Adicionar grupos onde é membro (evitar duplicatas)
      if (memberGroups) {
        memberGroups.forEach(memberGroup => {
          if (memberGroup.user_groups && !allGroups.find(g => g.id === memberGroup.user_groups.id)) {
            allGroups.push({
              ...memberGroup.user_groups,
              is_admin: memberGroup.role === 'admin'
            });
          }
        });
      }

      setGroups(allGroups);
    } catch (error) {
      console.error('Error fetching user groups:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar seus grupos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const createGroup = useCallback(async (data: CreateGroupData) => {
    try {
      setCreating(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      // Verificar se o usuário já tem 1 grupo
      const { data: existingGroups, error: countError } = await supabase
        .from('user_groups')
        .select('id')
        .eq('creator_id', user.id);

      if (countError) throw countError;

      if (existingGroups && existingGroups.length >= 1) {
        toast({
          title: "Limite atingido",
          description: "Você só pode criar até 1 grupo",
          variant: "destructive",
        });
        return false;
      }

      const { data: newGroup, error } = await supabase
        .from('user_groups')
        .insert({
          ...data,
          creator_id: user.id
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo criado com sucesso!",
      });

      fetchUserGroups();
      return true;
    } catch (error) {
      console.error('Error creating group:', error);
      toast({
        title: "Erro",
        description: "Falha ao criar grupo",
        variant: "destructive",
      });
      return false;
    } finally {
      setCreating(false);
    }
  }, [toast, fetchUserGroups]);

  const updateGroup = useCallback(async (groupId: string, data: Partial<CreateGroupData>) => {
    try {
      const { error } = await supabase
        .from('user_groups')
        .update(data)
        .eq('id', groupId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo atualizado com sucesso!",
      });

      fetchUserGroups();
      return true;
    } catch (error) {
      console.error('Error updating group:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar grupo",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchUserGroups]);

  const deleteGroup = useCallback(async (groupId: string) => {
    try {
      const { error } = await supabase
        .from('user_groups')
        .delete()
        .eq('id', groupId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo excluído com sucesso!",
      });

      fetchUserGroups();
      return true;
    } catch (error) {
      console.error('Error deleting group:', error);
      toast({
        title: "Erro",
        description: "Falha ao excluir grupo",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchUserGroups]);

  const leaveGroup = useCallback(async (groupId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Você saiu do grupo",
      });

      fetchUserGroups();
      return true;
    } catch (error) {
      console.error('Error leaving group:', error);
      toast({
        title: "Erro",
        description: "Falha ao sair do grupo",
        variant: "destructive",
      });
      return false;
    }
  }, [toast, fetchUserGroups]);

  useEffect(() => {
    fetchUserGroups();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('user_groups_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_groups'
      }, () => {
        fetchUserGroups();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'group_members'
      }, () => {
        fetchUserGroups();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchUserGroups]);

  return {
    groups,
    loading,
    creating,
    createGroup,
    updateGroup,
    deleteGroup,
    leaveGroup,
    refetch: fetchUserGroups
  };
}