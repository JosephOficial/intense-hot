import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Upload, Users, Search } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useMediaEditor } from "./useMediaEditor";

interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
}

export function CreateGroupDialog({ open, onOpenChange, onSuccess }: CreateGroupDialogProps) {
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupImage, setGroupImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [showMemberSearch, setShowMemberSearch] = useState(false);
  const { toast } = useToast();
  const { editFile, dialog: mediaEditorDialog } = useMediaEditor();

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0];
    e.target.value = "";
    if (!raw) return;
    let file = raw;
    if (raw.type.startsWith("image/") && raw.type !== "image/gif") {
      const edited = await editFile(raw, "image", { title: "Imagem do grupo" });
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
      setProfiles([]);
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

    if (friendIds.length === 0) {
      setProfiles([]);
      toast({
        title: "Sem amigos",
        description: "Você ainda não tem amigos para adicionar",
      });
      return;
    }

    // Buscar profiles apenas dos amigos
    const { data, error } = await supabase
      .from('profiles')
      .select('id, user_id, full_name, avatar_url')
      .in('user_id', friendIds)
      .ilike('full_name', `%${query}%`)
      .limit(10);

    if (error) {
      console.error('Error searching profiles:', error);
      return;
    }

    setProfiles(data || []);
  };

  const toggleMember = (userId: string) => {
    setSelectedMembers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        if (prev.length >= 9) { // 9 + criador = 10
          toast({
            title: "Limite atingido",
            description: "Você pode adicionar no máximo 9 membros",
            variant: "destructive"
          });
          return prev;
        }
        return [...prev, userId];
      }
    });
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Por favor, insira um nome para o grupo",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      // Verificar limite de 2 grupos por usuário
      const { count, error: countError } = await supabase
        .from('user_groups')
        .select('*', { count: 'exact', head: true })
        .eq('creator_id', user.id);

      if (countError) throw countError;

      if (count && count >= 2) {
        toast({
          title: "Limite atingido",
          description: "Você já criou 2 grupos. Exclua um para criar outro.",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      let imageUrl = null;

      // Upload da imagem se houver
      if (groupImage) {
        const fileExt = groupImage.name.split('.').pop();
        const fileName = `${user.id}/group-images/${user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError, data } = await supabase.storage
          .from('chat-media')
          .upload(fileName, groupImage);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-media')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      // Criar o grupo via RPC (função SECURITY DEFINER cuida do limite e RLS)
      const { data: groupData, error: groupError } = await supabase
        .rpc('create_user_group', {
          p_name: groupName,
          p_description: groupDescription || null,
          p_image_url: imageUrl,
          p_is_private: isPrivate,
          p_max_members: 10,
        });

      if (groupError) throw groupError;
      const group = groupData as any;

      // Adicionar membros selecionados (evitar duplicar o criador e membros repetidos)
      if (selectedMembers.length > 0) {
        const { data: { user } } = await supabase.auth.getUser();
        const uniqueMembers = Array.from(new Set(selectedMembers)).filter(id => id !== user?.id);
        if (uniqueMembers.length > 0) {
          const memberInserts = uniqueMembers.map(userId => ({
            group_id: group.id,
            user_id: userId,
            role: 'member'
          }));

          const { error: membersError } = await supabase
            .from('group_members')
            .upsert(memberInserts, { onConflict: 'group_id,user_id', ignoreDuplicates: true });

          if ((membersError as any)?.code !== undefined && (membersError as any)?.code !== '23505') {
            throw membersError;
          }
        }
      }

      toast({
        title: "Grupo criado!",
        description: "Seu grupo foi criado com sucesso"
      });

      // Reset form
      setGroupName("");
      setGroupDescription("");
      setGroupImage(null);
      setImagePreview(null);
      setIsPrivate(false);
      setSelectedMembers([]);
      setProfiles([]);
      setSearchQuery("");
      
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error creating group:', error);
      toast({
        title: "Erro ao criar grupo",
        description: error.message || "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-[#1A1F2C] text-white border-white/10">
        <DialogHeader>
          <DialogTitle>Criar Novo Grupo</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Image Upload */}
          <div className="flex justify-center">
            <label htmlFor="group-image" className="cursor-pointer">
              <div className="relative">
                {imagePreview ? (
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={imagePreview} />
                    <AvatarFallback><Users /></AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="h-24 w-24 rounded-full bg-primary/20 flex items-center justify-center">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                )}
                <div className="absolute bottom-0 right-0 bg-primary rounded-full p-1">
                  <Upload className="h-4 w-4" />
                </div>
              </div>
              <input
                id="group-image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </label>
          </div>

          {/* Group Name */}
          <div>
            <Label htmlFor="group-name">Nome do Grupo *</Label>
            <Input
              id="group-name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Digite o nome do grupo"
              className="bg-[#262B38] border-transparent text-white"
              maxLength={50}
            />
          </div>

          {/* Group Description */}
          <div>
            <Label htmlFor="group-description">Descrição (opcional)</Label>
            <Input
              id="group-description"
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              placeholder="Adicione uma descrição"
              className="bg-[#262B38] border-transparent text-white"
              maxLength={100}
            />
          </div>

          {/* Private Group */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="private"
              checked={isPrivate}
              onCheckedChange={(checked) => setIsPrivate(checked as boolean)}
            />
            <Label htmlFor="private" className="cursor-pointer">
              Grupo Privado
            </Label>
          </div>

          {/* Add Members */}
          <div>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setShowMemberSearch(!showMemberSearch)}
            >
              <Users className="h-4 w-4 mr-2" />
              Adicionar Membros ({selectedMembers.length}/9)
            </Button>

            {showMemberSearch && (
              <div className="mt-2 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      searchProfiles(e.target.value);
                    }}
                    placeholder="Buscar pessoas..."
                    className="pl-10 bg-[#262B38] border-transparent"
                  />
                </div>

                {/* Search Results */}
                {profiles.length > 0 && (
                  <div className="max-h-40 overflow-y-auto space-y-1 bg-[#262B38] rounded-lg p-2">
                    {profiles.map((profile) => (
                      <div
                        key={profile.id}
                        onClick={() => toggleMember(profile.user_id)}
                        className="flex items-center gap-2 p-2 hover:bg-white/10 rounded cursor-pointer"
                      >
                        <Checkbox
                          checked={selectedMembers.includes(profile.user_id)}
                          onCheckedChange={() => toggleMember(profile.user_id)}
                        />
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={profile.avatar_url || undefined} />
                          <AvatarFallback>{profile.full_name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{profile.full_name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Selected Members */}
                {selectedMembers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedMembers.map((userId) => {
                      const profile = profiles.find(p => p.user_id === userId);
                      return (
                        <div
                          key={userId}
                          className="flex items-center gap-1 bg-primary/20 rounded-full px-2 py-1"
                        >
                          <span className="text-xs">{profile?.full_name}</span>
                          <button
                            onClick={() => toggleMember(userId)}
                            className="hover:text-red-500"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Create Button */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateGroup}
              disabled={loading || !groupName.trim()}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {loading ? "Criando..." : "Criar Grupo"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    {mediaEditorDialog}
    </>
  );
}
