
import { useState, useEffect } from "react";
import { MapPin, Settings, LogOut, Wallet } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { EditProfileDialog } from "./EditProfileDialog";
import { AccountSettingsDialog } from "./AccountSettingsDialog";
import { useNavigate } from "react-router-dom";

interface ProfileHeaderProps {
  profile: {
    avatar_url?: string | null;
    full_name: string;
    is_couple: boolean;
    partner_name?: string | null;
    city?: string | null;
    state?: string | null;
    user_id: string;
  };
  isOwnProfile: boolean;
  onAvatarUpdate?: (newUrl: string) => void;
  onProfileUpdate?: () => void;
}

export function ProfileHeader({ profile, isOwnProfile, onAvatarUpdate, onProfileUpdate }: ProfileHeaderProps) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [editType, setEditType] = useState<'name' | 'location'>('name');
  const [uploading, setUploading] = useState(false);
  const [localAvatarUrl, setLocalAvatarUrl] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const tempPreviewRef = useState<{ url: string | null }>({ url: null })[0];

  useEffect(() => {
    const fetchUserEmail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    
    if (isOwnProfile) {
      fetchUserEmail();
    }
  }, [isOwnProfile]);

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      console.log('🔵 Iniciando mudança de avatar');
      const file = event.target.files?.[0];
      if (!file) {
        console.log('❌ Nenhum arquivo selecionado');
        return;
      }

      if (uploading) {
        console.log('⚠️ Upload já em andamento');
        return;
      }

      console.log('📁 Arquivo selecionado:', {
        name: file.name,
        type: file.type,
        size: file.size
      });

      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        console.log('❌ Tipo de arquivo inválido:', file.type);
        toast({
          title: "Erro",
          description: "Por favor, selecione apenas arquivos de imagem",
          variant: "destructive",
        });
        return;
      }

      // Validar tamanho do arquivo (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        console.log('❌ Arquivo muito grande:', file.size);
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive",
        });
        return;
      }

      setUploading(true);

      // Pré-visualização instantânea enquanto faz o upload
      try {
        const objectUrl = URL.createObjectURL(file);
        setLocalAvatarUrl(objectUrl);
        tempPreviewRef.url = objectUrl;
      } catch (_) {
        // Ignora erro de preview
      }
      
      console.log('⏳ Iniciando upload...');
      
      toast({
        title: "Carregando...",
        description: "Fazendo upload da nova foto",
      });

      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.user_id}/${crypto.randomUUID()}.${fileExt}`;
      console.log('📤 Caminho do arquivo:', filePath);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file, { 
          upsert: true, 
          contentType: file.type, 
          cacheControl: '3600' 
        });

      if (uploadError) {
        console.error('❌ Erro no upload:', uploadError);
        throw uploadError;
      }

      console.log('✅ Upload concluído:', uploadData);

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      console.log('🔗 URL pública gerada:', publicUrl);

      const { data: updateData, error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', profile.user_id)
        .select()
        .single();

      if (updateError) {
        console.error('❌ Erro ao atualizar perfil:', updateError);
        throw updateError;
      }

      console.log('✅ Perfil atualizado:', updateData);

      // Atualiza a UI imediatamente para a URL final
      setLocalAvatarUrl(publicUrl);
      if (tempPreviewRef.url) {
        try { URL.revokeObjectURL(tempPreviewRef.url); } catch (_) {}
        tempPreviewRef.url = null;
      }

      toast({
        title: "Sucesso",
        description: "Foto de perfil atualizada com sucesso",
      });
      
      // Clear input
      (event.target as HTMLInputElement).value = "";
      
      console.log('🔄 Chamando callback onAvatarUpdate');
      
      // Call callback to update parent component
      if (onAvatarUpdate) {
        onAvatarUpdate(publicUrl);
      }
      
      console.log('✅ Processo de atualização de avatar concluído');
      
    } catch (error: any) {
      console.error('💥 Erro ao mudar avatar:', error);
      (event.target as HTMLInputElement).value = "";
      toast({
        title: "Erro",
        description: `Falha ao atualizar foto de perfil: ${error.message || 'Erro desconhecido'}`,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (tempPreviewRef.url) {
        try { URL.revokeObjectURL(tempPreviewRef.url); } catch (_) {}
        tempPreviewRef.url = null;
      }
      console.log('🏁 Upload finalizado, uploading=false');
    }
  };

  const handleEditClick = (type: 'name' | 'location') => {
    setEditType(type);
    setEditDialogOpen(true);
  };
  
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Logout",
        description: "Você foi desconectado com sucesso",
      });
      navigate("/login");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao desconectar",
        variant: "destructive",
      });
    }
  };
  
  return (
    <div className="relative h-[70vh]">
      <div className="absolute inset-0">
        {(localAvatarUrl || profile.avatar_url) ? (
          <>
            <img
              src={`${localAvatarUrl || profile.avatar_url}?t=${Date.now()}`}
              alt={profile.full_name}
              className="w-full h-full object-cover"
              onError={(e) => {
                console.error('Erro ao carregar imagem:', e);
                // Tentar recarregar sem cache
                const target = e.target as HTMLImageElement;
                if (!target.src.includes('retry=1')) {
                  target.src = `${localAvatarUrl || profile.avatar_url}?retry=1&t=${Date.now()}`;
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
            {isOwnProfile && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="absolute top-4 right-4 cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
                    <Settings className="h-6 w-6 text-white" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48">
                  <DropdownMenuItem onSelect={() => setAccountSettingsOpen(true)}>
                    Minha Conta
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <label className={`cursor-pointer w-full ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {uploading ? 'Enviando...' : 'Trocar foto'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => handleEditClick('name')}>
                    Mudar nome
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => handleEditClick('location')}>
                    Mudar cidade
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate('/edit-divulgacao')}>
                    Editar divulgação
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleLogout} className="text-red-500">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-dark-lighter to-dark">
            {isOwnProfile && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="absolute top-4 right-4 cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
                    <Settings className="h-6 w-6 text-white" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48">
                  <DropdownMenuItem onSelect={() => setAccountSettingsOpen(true)}>
                    Minha Conta
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <label className={`cursor-pointer w-full ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      {uploading ? 'Enviando...' : 'Trocar foto'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => handleEditClick('name')}>
                    Mudar nome
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => handleEditClick('location')}>
                    Mudar cidade
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate('/edit-divulgacao')}>
                    Editar divulgação
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleLogout} className="text-red-500">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="flex justify-between items-end">
          <div className="flex items-center gap-4">
            {isOwnProfile && (
              <button
                onClick={() => navigate('/balance')}
                className="bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors"
              >
                <Wallet className="h-5 w-5 text-white" />
              </button>
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">{profile.full_name || 'Usuário'}</h1>
            {profile.is_couple && profile.partner_name && (
              <h2 className="text-xl text-gray-200 mb-2">& {profile.partner_name}</h2>
            )}
            
            <div className="flex items-center text-gray-200 mb-4">
              <MapPin className="h-5 w-5 mr-1" />
              <span className="text-sm">
                {profile.city || 'Cidade não informada'}
                {profile.state && profile.state.trim() && `, ${profile.state}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <EditProfileDialog
        isOpen={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        type={editType}
        currentValue={editType === 'name' ? profile.full_name : profile.city || ''}
        userId={profile.user_id}
        onSuccess={() => onProfileUpdate?.()}
      />

      <AccountSettingsDialog
        isOpen={accountSettingsOpen}
        onClose={() => setAccountSettingsOpen(false)}
        profile={profile}
        userEmail={userEmail}
        onUpdate={() => onProfileUpdate?.()}
      />
    </div>
  );
}
