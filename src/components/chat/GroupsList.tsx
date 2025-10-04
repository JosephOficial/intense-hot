import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Users, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CreateGroupDialog } from "./CreateGroupDialog";

interface GroupMember {
  id: string;
  username: string;
  avatar_url: string | null;
}

interface UserGroup {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  member_count: number;
  created_at: string;
  creator_id: string;
  is_private: boolean;
  last_message?: {
    content: string;
    created_at: string;
  };
  unread_count: number;
}

export function GroupsList() {
  const [groups, setGroups] = useState<UserGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const navigate = useNavigate();

  const fetchGroups = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Buscar grupos onde o usuário é membro
      const { data: memberGroups, error: memberError } = await supabase
        .from('group_members')
        .select(`
          group_id,
          user_groups (
            id,
            name,
            description,
            image_url,
            member_count,
            created_at,
            creator_id,
            is_private
          )
        `)
        .eq('user_id', user.id);

      if (memberError) throw memberError;

      // 2. Buscar grupos onde o usuário é criador (caso ainda não esteja em group_members)
      const { data: creatorGroups, error: creatorError } = await supabase
        .from('user_groups')
        .select('*')
        .eq('creator_id', user.id);

      if (creatorError) throw creatorError;

      // Combinar e remover duplicatas
      const memberGroupsData = memberGroups?.map(mg => mg.user_groups).filter(Boolean) as any[] || [];
      const allGroupsMap = new Map();
      
      [...memberGroupsData, ...(creatorGroups || [])].forEach(g => {
        if (g) allGroupsMap.set(g.id, g);
      });

      const groupsData = Array.from(allGroupsMap.values());

      // Para cada grupo, buscar última mensagem e contar não lidas
      const groupsWithMessages = await Promise.all(
        groupsData.map(async (group) => {
          // Última mensagem
          const { data: lastMessage } = await supabase
            .from('group_messages')
            .select('content, created_at')
            .eq('group_id', group.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          // Contar mensagens não lidas (simplificado - pode ser melhorado com tabela de leitura)
          const { count: unreadCount } = await supabase
            .from('group_messages')
            .select('*', { count: 'exact', head: true })
            .eq('group_id', group.id)
            .neq('user_id', user.id)
            .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

          return {
            ...group,
            last_message: lastMessage,
            unread_count: unreadCount || 0
          };
        })
      );

      setGroups(groupsWithMessages);
    } catch (error) {
      console.error('Error fetching groups:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups();

    // Subscribe to group changes
    const channel = supabase
      .channel('groups_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'group_messages'
      }, () => {
        fetchGroups();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchGroups]);

  const handleSelectGroup = useCallback((groupId: string) => {
    navigate(`/chat/group/${groupId}`);
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center px-4">
          <div className="relative mb-4">
            <Users className="h-16 w-16 text-gray-500" />
            <Button
              onClick={() => setCreateDialogOpen(true)}
              size="icon"
              className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-primary hover:bg-primary/90 shadow-lg"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Nenhum grupo</h3>
          <p className="text-gray-400 text-sm mb-4">
            Você ainda não faz parte de nenhum grupo
          </p>
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="bg-primary hover:bg-primary/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            Criar Grupo
          </Button>
        </div>

        <CreateGroupDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSuccess={fetchGroups}
        />
      </>
    );
  }

  return (
    <>
      <div className="space-y-px">
        {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => handleSelectGroup(group.id)}
          className="flex items-center gap-3 p-4 bg-[#262B38] hover:bg-[#2D3340] cursor-pointer transition-colors"
        >
          {/* Group Avatar */}
          <div className="relative flex-shrink-0">
            {group.image_url ? (
              <img
                src={group.image_url}
                alt={group.name}
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            )}
            {group.unread_count > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center rounded-full bg-primary text-xs px-1">
                {group.unread_count > 99 ? '99+' : group.unread_count}
              </Badge>
            )}
          </div>

          {/* Group Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-white truncate flex items-center gap-2">
                {group.name}
                {group.is_private && (
                  <span className="text-xs text-gray-400">(Privado)</span>
                )}
              </h3>
              {group.last_message && (
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                  {formatDistanceToNow(new Date(group.last_message.created_at), {
                    addSuffix: true,
                    locale: ptBR
                  })}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400 truncate">
                {group.last_message?.content || group.description || 'Sem mensagens'}
              </p>
              <div className="flex items-center gap-1 text-xs text-gray-500 flex-shrink-0 ml-2">
                <Users className="h-3 w-3" />
                <span>{group.member_count}</span>
              </div>
            </div>
          </div>
        </div>
        ))}
      </div>

      <CreateGroupDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={fetchGroups}
      />
    </>
  );
}
