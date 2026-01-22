import { useState, useEffect } from "react";
import { MapPin, Settings, LogOut, Wallet } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { EditProfileDialog } from "./EditProfileDialog";
import { AccountSettingsDialog } from "./AccountSettingsDialog";
import { CoupleAvatarDisplay } from "./CoupleAvatarDisplay";
import { AccountSwitcher } from "./AccountSwitcher";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useSavedAccounts } from "@/hooks/useSavedAccounts";
interface ProfileHeaderProps {
  profile: {
    avatar_url?: string | null;
    partner_avatar_url?: string | null;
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
export function ProfileHeader({
  profile,
  isOwnProfile,
  onAvatarUpdate,
  onProfileUpdate
}: ProfileHeaderProps) {
  const {
    toast
  } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: adminInfo } = useAdminCheck(profile.user_id);
  const { accounts } = useSavedAccounts();
  
  // Mostrar botão de troca se: é admin OU tem contas salvas (significa que já foi admin em algum momento)
  const showAccountSwitcher = adminInfo?.isAdmin || accounts.length > 0;
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [editType, setEditType] = useState<'name' | 'location'>('name');
  const [uploading, setUploading] = useState(false);
  const [localAvatarUrl, setLocalAvatarUrl] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const tempPreviewRef = useState<{
    url: string | null;
  }>({
    url: null
  })[0];
  useEffect(() => {
    const fetchUserEmail = async () => {
      const {
        data: {
          user
        }
      } = await supabase.auth.getUser();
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
      const file = event.target.files?.[0];
      if (!file || uploading) return;

      console.log('[Avatar] Arquivo selecionado:', file.name, file.type, file.size);

      // Validar tipo e tamanho
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erro",
          description: "Por favor, selecione apenas arquivos de imagem",
          variant: "destructive"
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive"
        });
        return;
      }

      setUploading(true);
      toast({
        title: "Carregando...",
        description: "Fazendo upload da nova foto"
      });

      // Obter o auth.uid() atual
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      console.log('[Avatar] Usuário autenticado:', user?.id, userError);
      
      if (!user || userError) {
        throw new Error('Usuário não autenticado. Faça login novamente.');
      }

      // Gerar nome único para o arquivo - usar timestamp para evitar conflitos
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const timestamp = Date.now();
      const uniqueId = crypto.randomUUID();
      const filePath = `${user.id}/avatar_${timestamp}_${uniqueId}.${fileExt}`;
      
      console.log('[Avatar] Iniciando upload para:', filePath);
      console.log('[Avatar] User ID:', user.id);
      
      // IMPORTANTE: Não usar upsert para evitar conflitos de política
      // Sempre criar novo arquivo com nome único
      const { error: uploadError, data: uploadData } = await supabase.storage
        .from('user-content')
        .upload(filePath, file, {
          cacheControl: '0',
          contentType: file.type,
        });
      
      console.log('[Avatar] Upload resultado:', { uploadError, uploadData });

      if (uploadError) {
        console.error('[Avatar] Erro detalhado no upload:', {
          message: uploadError.message,
          name: (uploadError as any).name,
          cause: (uploadError as any).cause,
        });
        throw new Error(`Erro no upload: ${uploadError.message}`);
      }

      // Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);
      
      // Adicionar timestamp para evitar cache do navegador
      const urlWithCacheBust = `${publicUrl}?t=${timestamp}`;
      console.log('[Avatar] URL pública:', urlWithCacheBust);

      // Atualizar banco de dados - usar a URL sem cache-bust
      const { error: updateError, data: updateData } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user.id)
        .select();

      console.log('[Avatar] Resultado da atualização no banco:', { updateError, updateData });

      if (updateError) {
        console.error('[Avatar] Erro ao salvar no banco:', updateError);
        throw new Error(`Erro ao salvar: ${updateError.message}`);
      }

      if (!updateData || updateData.length === 0) {
        console.error('[Avatar] Nenhum registro atualizado');
        throw new Error('Perfil não encontrado para atualização');
      }

      console.log('[Avatar] Banco atualizado com sucesso');

      // Atualizar estado local COM cache-bust para forçar refresh visual
      setLocalAvatarUrl(urlWithCacheBust);
      
      // Invalidar todas as queries relacionadas ao perfil
      await queryClient.invalidateQueries({ queryKey: ['profile'] });
      await queryClient.invalidateQueries({ queryKey: ['optimized-profile'] });
      await queryClient.invalidateQueries({ queryKey: ['profiles'] });
      
      toast({
        title: "Sucesso",
        description: "Foto de perfil atualizada!"
      });

      // Limpar input
      event.target.value = "";
      
      // Notificar componentes pai
      onAvatarUpdate?.(publicUrl);
      onProfileUpdate?.();
      
    } catch (error: any) {
      console.error('[Avatar] Erro completo:', error);
      toast({
        title: "Erro ao atualizar foto",
        description: error.message || 'Falha ao atualizar foto de perfil. Tente novamente.',
        variant: "destructive"
      });
      if (event.target) event.target.value = "";
    } finally {
      setUploading(false);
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
        description: "Você foi desconectado com sucesso"
      });
      navigate("/login");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao desconectar",
        variant: "destructive"
      });
    }
  };
  return <div className="relative h-[70vh]">
      <div className="absolute inset-0">
        {(() => {
          const finalAvatarSrc = localAvatarUrl || profile.avatar_url || undefined;
          
          // Verificar se é casal (com ou sem foto do parceiro)
          if (profile.is_couple && finalAvatarSrc) {
            return <>
              <CoupleAvatarDisplay
                primaryAvatar={finalAvatarSrc}
                partnerAvatar={profile.partner_avatar_url}
                primaryName={profile.full_name}
                partnerName={profile.partner_name}
              />
              {isOwnProfile && <div className="absolute top-4 right-4 flex items-center gap-2 z-30">
                  {showAccountSwitcher && <AccountSwitcher />}
                  <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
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
                        <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={uploading} />
                      </label>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => navigate('/edit-divulgacao')}>
                      Editar divulgação
                    </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </DropdownMenuContent>
              </DropdownMenu>
              </div>}
            </>;
          }
          
          // Comportamento atual para perfis não-casais ou sem foto do parceiro
          return finalAvatarSrc ? <>
            <img 
              key={finalAvatarSrc}
              src={finalAvatarSrc} 
              alt={profile.full_name} 
              className="w-full h-full object-cover" 
              loading="eager"
              onError={(e) => {
                const target = e.currentTarget;
                console.log('[ProfileHeader] Image failed to load:', target.src);
                if (finalAvatarSrc && !finalAvatarSrc.includes('retry=1')) {
                  try {
                    const url = new URL(finalAvatarSrc);
                    url.searchParams.set('retry', '1');
                    target.src = url.toString();
                  } catch {
                    target.src = `${finalAvatarSrc}?retry=1`;
                  }
                } else {
                  target.style.display = 'none';
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
            {isOwnProfile && <div className="absolute top-4 right-4 flex items-center gap-2 z-30">
                {showAccountSwitcher && <AccountSwitcher />}
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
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
                      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={uploading} />
                    </label>
                  </DropdownMenuItem>
                  
                  
                  <DropdownMenuItem onSelect={() => navigate('/edit-divulgacao')}>
                    Editar divulgação
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  
                </DropdownMenuContent>
              </DropdownMenu>
              </div>}
          </> : <div className="absolute inset-0 bg-gradient-to-b from-dark-lighter to-dark">
            {isOwnProfile && <div className="absolute top-4 right-4 flex items-center gap-2 z-30">
                {showAccountSwitcher && <AccountSwitcher />}
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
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
                      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={uploading} />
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
              </div>}
          </div>;
        })()}
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <div className="flex justify-between items-end">
          <div className="flex items-center gap-4">
            {isOwnProfile && <button onClick={() => navigate('/balance')} className="bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors">
                <Wallet className="h-5 w-5 text-white" />
              </button>}
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">{profile.full_name || 'Usuário'}</h1>
            {profile.is_couple && profile.partner_name && <h2 className="text-xl text-gray-200 mb-2">& {profile.partner_name}</h2>}
            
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

      <EditProfileDialog isOpen={editDialogOpen} onClose={() => setEditDialogOpen(false)} type={editType} currentValue={editType === 'name' ? profile.full_name : profile.city || ''} userId={profile.user_id} onSuccess={() => onProfileUpdate?.()} />

      <AccountSettingsDialog isOpen={accountSettingsOpen} onClose={() => setAccountSettingsOpen(false)} profile={profile} userEmail={userEmail} onUpdate={() => onProfileUpdate?.()} />
    </div>;
}