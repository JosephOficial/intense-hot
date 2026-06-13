import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { 
  Upload, 
  UserPlus, 
  UserMinus, 
  Trash2, 
  Search,
  Crown,
  LogOut
} from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { useMediaEditor } from "./useMediaEditor";

interface GroupSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  groupInfo: any;
  isCreator: boolean;
  onUpdate: () => void;
}

interface GroupMember {
  id: string;
  user_id: string;
  role: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  };
}

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
}

export function GroupSettings({ 
  open, 
  onOpenChange, 
  groupId, 
  groupInfo,
  isCreator,
  onUpdate 
}: GroupSettingsProps) {
  const { editFile, dialog: mediaEditorDialog } = useMediaEditor();
  const [groupName, setGroupName] = useState("");
  const [groupImage, setGroupImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (groupInfo) {
      setGroupName(groupInfo.name);
      setImagePreview(groupInfo.image_url);
    }
    if (open) {
      fetchMembers();
    }
  }, [groupInfo, open]);

  const fetchMembers = async () => {
    const { data, error } = await supabase
      .from('group_members')
      .select(`
        id,
        user_id,
        role,
        profiles:user_id (
          full_name,
          avatar_url
        )
      `)
      .eq('group_id', groupId);

    if (error) {
      console.error('Error fetching members:', error);
      return;
    }

    setMembers(data as any);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0];
    e.target.value = "";
    if (!raw) return;
    const isVideo = raw.type.startsWith("video/");
    let file = raw;
    if (raw.type !== "image/gif") {
      const edited = await editFile(raw, isVideo ? "video" : "image", { title: "Imagem do grupo" });
      if (!edited) return;
      file = edited.file;
    }
    setGroupImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };


  const searchProfiles = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Buscar amigos aceitos (em ambas direções)
    const { data: friendRequests, error: friendError } = await supabase
      .from('friend_requests')
      .select('sender_id, receiver_id')
      .eq('status', 'accepted')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

    if (friendError) {
      console.error('Error fetching friends:', friendError);
      return;
    }

    // Extrair IDs dos amigos
    const friendIds = friendRequests?.map(fr => 
      fr.sender_id === user.id ? fr.receiver_id : fr.sender_id
    ) || [];

    // IDs dos membros atuais
    const memberIds = members.map(m => m.user_id);
    
    // Filtrar amigos que não são membros
    const availableFriendIds = friendIds.filter(id => !memberIds.includes(id));

    if (availableFriendIds.length === 0) {
      setSearchResults([]);
      toast({
        title: "Sem amigos disponíveis",
        description: "Todos os seus amigos já estão no grupo",
      });
      return;
    }

    // Buscar profiles apenas dos amigos disponíveis
    const { data, error } = await supabase
      .from('profiles')
      .select('id, user_id, full_name, avatar_url')
      .in('user_id', availableFriendIds)
      .ilike('full_name', `%${query}%`)
      .limit(10);

    if (error) {
      console.error('Error searching profiles:', error);
      return;
    }

    setSearchResults(data || []);
  };

  const handleAddMember = async (userId: string) => {
    if (members.length >= 10) {
      toast({
        title: "Limite atingido",
        description: "O grupo já atingiu o máximo de 10 membros",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('group_members')
        .insert({
          group_id: groupId,
          user_id: userId,
          role: 'member'
        });

      if (error) throw error;

      toast({
        title: "Membro adicionado!",
        description: "O usuário foi adicionado ao grupo"
      });

      fetchMembers();
      setSearchQuery("");
      setSearchResults([]);
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Erro ao adicionar membro",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;

      toast({
        title: "Membro removido",
        description: "O usuário foi removido do grupo"
      });

      fetchMembers();
      onUpdate();
    } catch (error: any) {
      toast({
        title: "Erro ao remover membro",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateGroup = async () => {
    if (!isCreator) return;

    setLoading(true);
    try {
      let imageUrl = imagePreview;

      if (groupImage) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Não autenticado");

        const fileExt = groupImage.name.split('.').pop();
        const fileName = `${user.id}/group-images/${groupId}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('chat-media')
          .upload(fileName, groupImage);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-media')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      const { error } = await supabase
        .from('user_groups')
        .update({
          name: groupName,
          image_url: imageUrl
        })
        .eq('id', groupId);

      if (error) throw error;

      toast({
        title: "Grupo atualizado!",
        description: "As alterações foram salvas"
      });

      onUpdate();
    } catch (error: any) {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGroup = async () => {
    try {
      const { error } = await supabase
        .from('user_groups')
        .delete()
        .eq('id', groupId);

      if (error) throw error;

      toast({
        title: "Grupo excluído",
        description: "O grupo foi excluído com sucesso"
      });

      navigate('/direct-messages');
    } catch (error: any) {
      toast({
        title: "Erro ao excluir grupo",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleLeaveGroup = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const member = members.find(m => m.user_id === user.id);
      if (!member) return;

      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('id', member.id);

      if (error) throw error;

      toast({
        title: "Você saiu do grupo",
        description: "Você não faz mais parte deste grupo"
      });

      navigate('/direct-messages');
    } catch (error: any) {
      toast({
        title: "Erro ao sair do grupo",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-md bg-[#1A1F2C] text-white border-white/10 overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-white">Configurações do Grupo</SheetTitle>
          </SheetHeader>

          <div className="space-y-6 mt-6">
            {/* Group Image */}
            {isCreator && (
              <div className="flex justify-center">
                <label htmlFor="group-image-edit" className="cursor-pointer">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={imagePreview || undefined} />
                      <AvatarFallback>{groupName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-0 right-0 bg-primary rounded-full p-2">
                      <Upload className="h-4 w-4" />
                    </div>
                  </div>
                  <input
                    id="group-image-edit"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              </div>
            )}

            {/* Group Name */}
            {isCreator && (
              <div>
                <Label>Nome do Grupo</Label>
                <Input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="bg-[#262B38] border-transparent text-white"
                />
                <Button
                  onClick={handleUpdateGroup}
                  disabled={loading}
                  className="w-full mt-2 bg-primary hover:bg-primary/90"
                >
                  Salvar Alterações
                </Button>
              </div>
            )}

            {/* Members Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Membros ({members.length}/10)</h3>
                {isCreator && members.length < 10 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAddMember(!showAddMember)}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />
                    Adicionar
                  </Button>
                )}
              </div>

              {/* Add Member Search */}
              {showAddMember && isCreator && (
                <div className="mb-4 space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        searchProfiles(e.target.value);
                      }}
                      placeholder="Buscar para adicionar..."
                      className="pl-10 bg-[#262B38] border-transparent"
                    />
                  </div>

                  {searchResults.length > 0 && (
                    <div className="max-h-32 overflow-y-auto bg-[#262B38] rounded-lg p-2 space-y-1">
                      {searchResults.map((profile) => (
                        <div
                          key={profile.id}
                          onClick={() => handleAddMember(profile.user_id)}
                          className="flex items-center gap-2 p-2 hover:bg-white/10 rounded cursor-pointer"
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={profile.avatar_url || undefined} />
                            <AvatarFallback>{profile.full_name[0]}</AvatarFallback>
                          </Avatar>
                          <span className="text-sm flex-1">{profile.full_name}</span>
                          <UserPlus className="h-4 w-4 text-primary" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Members List */}
              <div className="space-y-2">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 bg-[#262B38] rounded-lg"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={member.profiles?.avatar_url || undefined} />
                      <AvatarFallback>{member.profiles?.full_name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{member.profiles?.full_name}</p>
                      {member.role === 'admin' && (
                        <div className="flex items-center gap-1 text-xs text-primary">
                          <Crown className="h-3 w-3" />
                          <span>Criador</span>
                        </div>
                      )}
                    </div>
                    {isCreator && member.role !== 'admin' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveMember(member.id)}
                        className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                      >
                        <UserMinus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-4 border-t border-white/10">
              {isCreator ? (
                <Button
                  onClick={() => setShowDeleteDialog(true)}
                  variant="destructive"
                  className="w-full"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir Grupo
                </Button>
              ) : (
                <Button
                  onClick={handleLeaveGroup}
                  variant="destructive"
                  className="w-full"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair do Grupo
                </Button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[#1A1F2C] text-white border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir grupo?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Esta ação não pode ser desfeita. Todos os membros serão removidos e as mensagens serão apagadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-white/10">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGroup}
              className="bg-red-500 hover:bg-red-600"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {mediaEditorDialog}
    </>
  );
}
