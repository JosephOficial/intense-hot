import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Camera, 
  Users, 
  UserPlus, 
  UserMinus, 
  Crown, 
  Edit, 
  Trash2, 
  LogOut,
  Loader2,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface GroupInfo {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  member_count: number;
  creator_id: string;
  is_admin: boolean;
}

interface GroupMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  profile: {
    full_name: string;
    avatar_url: string | null;
    username: string | null;
  };
}

interface GroupManagementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupInfo: GroupInfo;
  onGroupUpdated: () => void;
}

export function GroupManagementDialog({ 
  open, 
  onOpenChange, 
  groupInfo, 
  onGroupUpdated 
}: GroupManagementDialogProps) {
  const [activeTab, setActiveTab] = useState("info");
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupImage, setGroupImage] = useState<File | null>(null);
  const [groupImageUrl, setGroupImageUrl] = useState("");
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<GroupMember | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setGroupName(groupInfo.name);
      setGroupDescription(groupInfo.description || "");
      setGroupImageUrl(groupInfo.image_url || "");
      setGroupImage(null);
      fetchMembers();
    }
  }, [open, groupInfo]);

  const fetchMembers = async () => {
    setMembersLoading(true);
    try {
      const { data: members, error } = await supabase
        .from('group_members')
        .select(`
          id,
          user_id,
          role,
          joined_at,
          profiles!inner(
            full_name,
            avatar_url,
            username
          )
        `)
        .eq('group_id', groupInfo.id)
        .order('joined_at', { ascending: true });

      if (error) throw error;

      const transformedMembers: GroupMember[] = members?.map(member => ({
        id: member.id,
        user_id: member.user_id,
        role: member.role,
        joined_at: member.joined_at,
        profile: {
          full_name: (member.profiles as any).full_name,
          avatar_url: (member.profiles as any).avatar_url,
          username: (member.profiles as any).username
        }
      })) || [];

      setMembers(transformedMembers);
    } catch (error) {
      console.error('Error fetching members:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar membros do grupo",
        variant: "destructive",
      });
    } finally {
      setMembersLoading(false);
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setGroupImage(file);
      const url = URL.createObjectURL(file);
      setGroupImageUrl(url);
    }
  };

  const uploadGroupImage = async (): Promise<string | null> => {
    if (!groupImage) return groupInfo.image_url;

    try {
      const fileExt = groupImage.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `group-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, groupImage);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleUpdateGroup = async () => {
    if (!groupName.trim()) {
      toast({
        title: "Erro",
        description: "Nome do grupo é obrigatório",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      let imageUrl = await uploadGroupImage();

      const { error } = await supabase
        .from('user_groups')
        .update({
          name: groupName,
          description: groupDescription || null,
          image_url: imageUrl
        })
        .eq('id', groupInfo.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo atualizado com sucesso!",
      });

      onGroupUpdated();
    } catch (error) {
      console.error('Error updating group:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar grupo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (member: GroupMember) => {
    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('id', member.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro removido do grupo",
      });

      fetchMembers();
      onGroupUpdated();
    } catch (error) {
      console.error('Error removing member:', error);
      toast({
        title: "Erro",
        description: "Falha ao remover membro",
        variant: "destructive",
      });
    }
  };

  const handlePromoteToAdmin = async (member: GroupMember) => {
    try {
      const { error } = await supabase
        .from('group_members')
        .update({ role: 'admin' })
        .eq('id', member.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Membro promovido a administrador",
      });

      fetchMembers();
    } catch (error) {
      console.error('Error promoting member:', error);
      toast({
        title: "Erro",
        description: "Falha ao promover membro",
        variant: "destructive",
      });
    }
  };

  const handleLeaveGroup = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupInfo.id)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Você saiu do grupo",
      });

      onOpenChange(false);
      onGroupUpdated();
    } catch (error) {
      console.error('Error leaving group:', error);
      toast({
        title: "Erro",
        description: "Falha ao sair do grupo",
        variant: "destructive",
      });
    }
  };

  const handleDeleteGroup = async () => {
    try {
      const { error } = await supabase
        .from('user_groups')
        .delete()
        .eq('id', groupInfo.id);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: "Grupo excluído com sucesso",
      });

      onOpenChange(false);
      onGroupUpdated();
    } catch (error) {
      console.error('Error deleting group:', error);
      toast({
        title: "Erro",
        description: "Falha ao excluir grupo",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg bg-[#1A1F2C] border-white/10 max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-white">
              Informações do Grupo
            </DialogTitle>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-[#262B38]">
              <TabsTrigger value="info" className="text-white data-[state=active]:bg-primary">
                <Edit className="h-4 w-4 mr-1" />
                Editar
              </TabsTrigger>
              <TabsTrigger value="members" className="text-white data-[state=active]:bg-primary">
                <Users className="h-4 w-4 mr-1" />
                Membros
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-4 mt-4">
              {/* Group Image */}
              <div className="flex justify-center">
                <div className="relative">
                  <div
                    className="w-24 h-24 rounded-full bg-[#262B38] flex items-center justify-center cursor-pointer hover:bg-[#2A2F3C] transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {groupImageUrl ? (
                      <img
                        src={groupImageUrl}
                        alt="Group"
                        className="w-24 h-24 rounded-full object-cover"
                      />
                    ) : (
                      <Camera className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    disabled={!groupInfo.is_admin}
                  />
                </div>
              </div>

              {/* Group Name */}
              <div className="space-y-2">
                <Label htmlFor="groupName" className="text-white">
                  Nome do Grupo
                </Label>
                <Input
                  id="groupName"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="bg-[#262B38] border-white/10 text-white"
                  disabled={!groupInfo.is_admin}
                  maxLength={25}
                />
              </div>

              {/* Group Description */}
              <div className="space-y-2">
                <Label htmlFor="groupDescription" className="text-white">
                  Descrição
                </Label>
                <Textarea
                  id="groupDescription"
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  className="bg-[#262B38] border-white/10 text-white resize-none"
                  disabled={!groupInfo.is_admin}
                  rows={3}
                  maxLength={139}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2">
                {groupInfo.is_admin && (
                  <Button
                    onClick={handleUpdateGroup}
                    disabled={loading}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      "Salvar Alterações"
                    )}
                  </Button>
                )}

                <Button
                  variant="outline"
                  onClick={() => setShowLeaveDialog(true)}
                  className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair do Grupo
                </Button>

                {groupInfo.is_admin && (
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(true)}
                    className="border-red-500 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir Grupo
                  </Button>
                )}
              </div>
            </TabsContent>

            <TabsContent value="members" className="mt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-white font-medium">
                    Membros ({members.length})
                  </h4>
                  {groupInfo.is_admin && (
                    <Button size="sm" variant="outline" className="border-primary text-primary">
                      <UserPlus className="h-4 w-4 mr-1" />
                      Adicionar
                    </Button>
                  )}
                </div>

                <ScrollArea className="h-64">
                  {membersLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-[#262B38]"
                        >
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={member.profile.avatar_url || ""} />
                            <AvatarFallback className="bg-primary/20 text-primary">
                              {member.profile.full_name?.charAt(0)?.toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-white">
                                {member.profile.full_name}
                              </p>
                              {member.role === 'admin' && (
                                <Crown className="h-4 w-4 text-yellow-500" />
                              )}
                              {member.user_id === groupInfo.creator_id && (
                                <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
                                  Criador
                                </span>
                              )}
                            </div>
                            {member.profile.username && (
                              <p className="text-xs text-gray-400">
                                @{member.profile.username}
                              </p>
                            )}
                          </div>

                          {groupInfo.is_admin && member.user_id !== groupInfo.creator_id && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="bg-[#262B38] border-white/10">
                                {member.role !== 'admin' && (
                                  <DropdownMenuItem
                                    onClick={() => handlePromoteToAdmin(member)}
                                    className="text-white hover:bg-white/10"
                                  >
                                    <Crown className="h-4 w-4 mr-2" />
                                    Promover a Admin
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  onClick={() => setMemberToRemove(member)}
                                  className="text-red-400 hover:bg-red-500/10"
                                >
                                  <UserMinus className="h-4 w-4 mr-2" />
                                  Remover do Grupo
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Delete Group Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[#1A1F2C] border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Excluir Grupo
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Tem certeza de que deseja excluir este grupo? Esta ação não pode ser desfeita e todos os membros serão removidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white hover:bg-white/10">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGroup}
              className="bg-red-500 hover:bg-red-600"
            >
              Excluir Grupo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Leave Group Confirmation */}
      <AlertDialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <AlertDialogContent className="bg-[#1A1F2C] border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Sair do Grupo
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Tem certeza de que deseja sair deste grupo? Você precisará ser adicionado novamente por um administrador para voltar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white hover:bg-white/10">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLeaveGroup}
              className="bg-orange-500 hover:bg-orange-600"
            >
              Sair do Grupo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove Member Confirmation */}
      <AlertDialog open={!!memberToRemove} onOpenChange={() => setMemberToRemove(null)}>
        <AlertDialogContent className="bg-[#1A1F2C] border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Remover Membro
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Tem certeza de que deseja remover {memberToRemove?.profile.full_name} do grupo?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white hover:bg-white/10">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (memberToRemove) {
                  handleRemoveMember(memberToRemove);
                  setMemberToRemove(null);
                }
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}