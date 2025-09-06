import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Camera, Users, Search, Loader2 } from "lucide-react";
import { useEffect } from "react";

interface GroupCreationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGroupCreated: () => void;
}

interface User {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  username: string | null;
}

export function GroupCreationDialog({ open, onOpenChange, onGroupCreated }: GroupCreationDialogProps) {
  const [step, setStep] = useState(1); // 1: Group Info, 2: Add Members
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupImage, setGroupImage] = useState<File | null>(null);
  const [groupImageUrl, setGroupImageUrl] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open && step === 2) {
      fetchUsers();
    }
  }, [open, step]);

  const fetchUsers = async () => {
    setFetchingUsers(true);
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) return;

      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, user_id, full_name, avatar_url, username')
        .neq('user_id', currentUser.id)
        .limit(50);

      if (error) throw error;
      setUsers(profiles || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar usuários",
        variant: "destructive",
      });
    } finally {
      setFetchingUsers(false);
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
    if (!groupImage) return null;

    try {
      // First, ensure bucket exists by calling our edge function
      const { error: bucketError } = await supabase.functions.invoke('create-storage-bucket');
      if (bucketError) {
        console.warn('Bucket creation warning:', bucketError);
        // Continue anyway as bucket might already exist
      }

      const fileExt = groupImage.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `group-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, groupImage, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      // Return null instead of throwing to allow group creation without image
      return null;
    }
  };

  const handleCreateGroup = async () => {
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Upload group image if provided
      let imageUrl = null;
      if (groupImage) {
        imageUrl = await uploadGroupImage();
      }

      // Create the group
      const { data: group, error: groupError } = await supabase
        .from('user_groups')
        .insert({
          name: groupName,
          description: groupDescription || null,
          image_url: imageUrl,
          creator_id: user.id,
          is_private: false,
          max_members: 256,
          member_count: 1 + selectedMembers.length
        })
        .select()
        .single();

      if (groupError) {
        console.error('Error creating group:', groupError);
        throw groupError;
      }

      // Add creator as admin to group_members
      const { error: creatorError } = await supabase
        .from('group_members')
        .insert({
          group_id: group.id,
          user_id: user.id,
          role: 'admin'
        });

      if (creatorError) {
        console.error('Error adding creator as admin:', creatorError);
        throw creatorError;
      }

      // Add selected members to the group
      if (selectedMembers.length > 0) {
        const memberInserts = selectedMembers.map(userId => ({
          group_id: group.id,
          user_id: userId,
          role: 'member'
        }));

        const { error: membersError } = await supabase
          .from('group_members')
          .insert(memberInserts);

        if (membersError) {
          console.error('Error adding members:', membersError);
          // Don't throw error, just log it as group was created successfully
        }
      }

      toast({
        title: "Sucesso",
        description: "Grupo criado com sucesso!",
      });

      // Reset form
      setStep(1);
      setGroupName("");
      setGroupDescription("");
      setGroupImage(null);
      setGroupImageUrl("");
      setSelectedMembers([]);
      setSearchQuery("");

      onGroupCreated();
    } catch (error) {
      console.error('Error creating group:', error);
      toast({
        title: "Erro",
        description: "Falha ao criar grupo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMemberToggle = (userId: string) => {
    setSelectedMembers(prev => 
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const filteredUsers = users.filter(user =>
    user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleClose = () => {
    setStep(1);
    setGroupName("");
    setGroupDescription("");
    setGroupImage(null);
    setGroupImageUrl("");
    setSelectedMembers([]);
    setSearchQuery("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-[#1A1F2C] border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">
            {step === 1 ? "Novo Grupo" : "Adicionar Membros"}
          </DialogTitle>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-6">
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
                />
              </div>
            </div>

            {/* Group Name */}
            <div className="space-y-2">
              <Label htmlFor="groupName" className="text-white">
                Nome do Grupo *
              </Label>
              <Input
                id="groupName"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Digite o nome do grupo"
                className="bg-[#262B38] border-white/10 text-white"
                maxLength={25}
              />
              <p className="text-xs text-gray-400">
                {groupName.length}/25
              </p>
            </div>

            {/* Group Description */}
            <div className="space-y-2">
              <Label htmlFor="groupDescription" className="text-white">
                Descrição (opcional)
              </Label>
              <Textarea
                id="groupDescription"
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                placeholder="Digite uma descrição para o grupo"
                className="bg-[#262B38] border-white/10 text-white resize-none"
                rows={3}
                maxLength={139}
              />
              <p className="text-xs text-gray-400">
                {groupDescription.length}/139
              </p>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={handleClose}
                className="border-white/10 text-white hover:bg-white/10"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => setStep(2)}
                disabled={!groupName.trim()}
                className="bg-primary hover:bg-primary/90"
              >
                Avançar
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Pesquisar usuários"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#262B38] border-white/10 text-white"
              />
            </div>

            {/* Selected Members Count */}
            {selectedMembers.length > 0 && (
              <p className="text-sm text-primary">
                {selectedMembers.length} membro(s) selecionado(s)
              </p>
            )}

            {/* Members List */}
            <ScrollArea className="h-64">
              {fetchingUsers ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-[#262B38] cursor-pointer"
                      onClick={() => handleMemberToggle(user.user_id)}
                    >
                      <Checkbox
                        checked={selectedMembers.includes(user.user_id)}
                        className="border-white/20"
                      />
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar_url || ""} />
                        <AvatarFallback className="bg-primary/20 text-primary">
                          {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">
                          {user.full_name}
                        </p>
                        {user.username && (
                          <p className="text-xs text-gray-400">
                            @{user.username}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="border-white/10 text-white hover:bg-white/10"
              >
                Voltar
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="border-white/10 text-white hover:bg-white/10"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateGroup}
                  disabled={loading}
                  className="bg-primary hover:bg-primary/90"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4 mr-2" />
                      Criar Grupo
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}