import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  Crown,
  Search,
  Loader2 
} from "lucide-react";
import { UserGroup } from "@/hooks/useUserGroups";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface GroupMember {
  id: string;
  user_id: string;
  role: 'admin' | 'member';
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
  const [addingMember, setAddingMember] = useState(false);
  const { toast } = useToast();

  const fetchMembers = async () => {
    if (!open) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select(`
          *,
          profiles:user_id (
            full_name,
            avatar_url
          )
        `)
        .eq('group_id', group.id)
        .order('joined_at', { ascending: true });

      if (error) throw error;
      setMembers(data || []);
    } catch (error) {
      console.error('Error fetching members:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os membros",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addMember = async () => {
    if (!searchEmail.trim()) return;
    
    if (members.length >= group.max_members) {
      toast({
        title: "Limite atingido",
        description: `O grupo já atingiu o limite máximo de ${group.max_members} membros`,
        variant: "destructive",
      });
      return;
    }

    setAddingMember(true);
    try {
      // First, find the user by email
      const { data: userData, error: userError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('contact_info->email', searchEmail.trim())
        .single();

      if (userError || !userData) {
        toast({
          title: "Usuário não encontrado",
          description: "Não foi possível encontrar um usuário com este email",
          variant: "destructive",
        });
        return;
      }

      // Check if user is already a member
      const existingMember = members.find(m => m.user_id === userData.user_id);
      if (existingMember) {
        toast({
          title: "Usuário já é membro",
          description: "Este usuário já faz parte do grupo",
          variant: "destructive",
        });
        return;
      }

      // Add the member
      const { error: addError } = await supabase
        .from('group_members')
        .insert({
          group_id: group.id,
          user_id: userData.user_id,
          role: 'member'
        });

      if (addError) throw addError;

      toast({
        title: "Membro adicionado",
        description: "Usuário adicionado ao grupo com sucesso!",
      });

      setSearchEmail("");
      fetchMembers();
    } catch (error: any) {
      console.error('Error adding member:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível adicionar o membro",
        variant: "destructive",
      });
    } finally {
      setAddingMember(false);
    }
  };

  const removeMember = async (memberId: string, memberName: string) => {
    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      toast({
        title: "Membro removido",
        description: `${memberName} foi removido do grupo`,
      });

      fetchMembers();
    } catch (error: any) {
      console.error('Error removing member:', error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível remover o membro",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5" />
            Gerenciar Membros - {group.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add member section */}
          <div className="border rounded-lg p-4">
            <Label className="text-sm font-medium">Adicionar Membro</Label>
            <div className="flex space-x-2 mt-2">
              <div className="flex-1">
                <Input
                  placeholder="Digite o email do usuário"
                  type="email"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                />
              </div>
              <Button 
                onClick={addMember} 
                disabled={!searchEmail.trim() || addingMember}
                size="icon"
              >
                {addingMember ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {members.length}/{group.max_members} membros
            </p>
          </div>

          {/* Members list */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : members.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Nenhum membro encontrado
              </p>
            ) : (
              members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={member.profiles?.avatar_url} />
                      <AvatarFallback>
                        {member.profiles?.full_name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">
                        {member.profiles?.full_name || 'Usuário'}
                      </p>
                      <div className="flex items-center space-x-2">
                        <Badge variant={member.role === 'admin' ? 'default' : 'secondary'} className="text-xs">
                          {member.role === 'admin' ? (
                            <>
                              <Crown className="h-3 w-3 mr-1" />
                              Admin
                            </>
                          ) : (
                            'Membro'
                          )}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  {member.role !== 'admin' && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeMember(member.id, member.profiles?.full_name || 'Usuário')}
                      className="text-destructive hover:text-destructive"
                    >
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}