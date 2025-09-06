import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@supabase/auth-helpers-react';
import { useToast } from '@/hooks/use-toast';

export interface UserGroup {
  id: string;
  name: string;
  description?: string;
  image_url?: string;
  creator_id: string;
  is_private: boolean;
  max_members: number;
  member_count: number;
  created_at: string;
  updated_at: string;
}

export function useUserGroups() {
  const [groups, setGroups] = useState<UserGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useUser();
  const { toast } = useToast();

  const fetchGroups = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_groups')
        .select('*')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGroups(data || []);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os grupos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (groupData: {
    name: string;
    description?: string;
    image_url?: string;
    is_private: boolean;
  }) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('user_groups')
        .insert({
          ...groupData,
          creator_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo criado com sucesso!",
      });

      fetchGroups();
      return data;
    } catch (error: any) {
      console.error('Error creating group:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o grupo",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateGroup = async (groupId: string, updates: Partial<UserGroup>) => {
    try {
      const { error } = await supabase
        .from('user_groups')
        .update(updates)
        .eq('id', groupId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo atualizado com sucesso!",
      });

      fetchGroups();
    } catch (error: any) {
      console.error('Error updating group:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o grupo",
        variant: "destructive",
      });
    }
  };

  const deleteGroup = async (groupId: string) => {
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

      fetchGroups();
    } catch (error: any) {
      console.error('Error deleting group:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível excluir o grupo",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [user]);

  return {
    groups,
    loading,
    createGroup,
    updateGroup,
    deleteGroup,
    refetch: fetchGroups,
  };
}