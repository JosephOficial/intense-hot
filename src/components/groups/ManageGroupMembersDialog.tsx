import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserPlus, UserMinus, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { UserGroup } from "@/hooks/useUserGroups";

interface GroupMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  profiles?: {
    full_name: string;
    avatar_url?: string;
  };
}

interface ManageGroupMembersDialogProps {
  group: UserGroup;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManageGroupMembersDialog({ group, open, onOpenChange }: ManageGroupMembersDialogProps) {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [searchEmail, setSearchEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      fetchMembers();
    }
  }, [open, group.id]);

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select('*')
        .eq('group_id', group.id)
        .order('joined_at', { ascending: true });

      if (error) throw error;
      
      // Fetch profile data separately
      const membersWithProfiles = await Promise.all(
        (data || []).map(async (member) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('user_id', member.user_id)
            .single();
          
          return {
            ...member,
            profiles: profileData
          };
        })
      );
      
      setMembers(membersWithProfiles);
    } catch (error) {
      console.error('Error fetching members:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar membros",
        variant: "destructive",
      });
    }
  };

  const addMember = async () => {
    if (!searchEmail.trim()) return;

    try {
      setLoading(true);

      // Check if group is at capacity
      if (group.member_count >= group.max_members) {
        toast({
          title: "Limite atingido",
          description: "O grupo já atingiu o limite máximo de membros",
          variant: "destructive",
        });
        return;
      }

      // Find user by email
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('user_id')
        .ilike('contact_info->email', `%${searchEmail}%`)
        .limit(1);

      if (profileError) throw profileError;

      if (!profiles || profiles.length === 0) {
        toast({
          title: "Usuário não encontrado",
          description: "Nenhum usuário encontrado com este email",
          variant: "destructive",
        });
        return;
      }

      const userId = profiles[0].user_id;

      // Check if user is already a member
      const existingMember = members.find(m => m.user_id === userId);
      if (existingMember) {
        toast({
          title: "Usuário já é membro",
          description: "Este usuário já faz parte do grupo",
          variant: "destructive",
        });
        return;
      }

      // Add member
      const { error } = await supabase
        .from('group_members')
        .insert({
          group_id: group.id,
          user_id: userId,
          role: 'member'
        });

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro adicionado com sucesso!",
      });

      setSearchEmail("");
      fetchMembers();
    } catch (error) {
      console.error('Error adding member:', error);
      toast({
        title: "Erro",
        description: "Falha ao adicionar membro",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const removeMember = async (memberId: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro removido com sucesso!",
      });

      fetchMembers();
    } catch (error) {
      console.error('Error removing member:', error);
      toast({
        title: "Erro",
        description: "Falha ao remover membro",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[600px]">
        <DialogHeader>
          <DialogTitle>Gerenciar Membros - {group.name}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Add member section */}
          <div className="flex space-x-2">
            <Input
              placeholder="Email do usuário"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addMember()}
            />
            <Button onClick={addMember} disabled={loading || !searchEmail.trim()}>
              <UserPlus className="h-4 w-4" />
            </Button>
          </div>

          {/* Member count */}
          <div className="text-sm text-muted-foreground">
            {members.length}/{group.max_members} membros
          </div>

          {/* Members list */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-2 rounded-lg border">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.profiles?.avatar_url} />
                    <AvatarFallback>
                      {member.profiles?.full_name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">
                      {member.profiles?.full_name || 'Usuário'}
                    </div>
                    <div className="flex items-center space-x-1">
                      {member.role === 'admin' && (
                        <Badge variant="secondary" className="text-xs">
                          <Crown className="h-3 w-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                {member.role !== 'admin' && member.user_id !== group.creator_id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeMember(member.id, member.user_id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <UserMinus className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}