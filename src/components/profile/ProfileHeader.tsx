import { useState, useEffect, useRef } from "react";
import { MapPin, Settings, Wallet } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { PepperIcon } from "@/components/promoter/PepperIcon";
import { ProfileAbout } from "./ProfileAbout";
import { EditProfileDialog } from "./EditProfileDialog";
import { AccountSettingsDialog } from "./AccountSettingsDialog";
import { CoupleAvatarDisplay } from "./CoupleAvatarDisplay";
import { AccountSwitcher } from "./AccountSwitcher";
import { PrivateGalleryPreview } from "./PrivateGalleryPreview";
import { ProfileInteractionBar } from "./ProfileInteractionBar";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useSavedAccounts } from "@/hooks/useSavedAccounts";
import { useRegisterVisit } from "@/hooks/useProfileInteractions";
import { useUser } from "@supabase/auth-helpers-react";
import { useMediaEditor } from "@/components/chat/useMediaEditor";


function AvatarToggle({ avatarSrc, fullName, onClick }: { avatarSrc?: string; fullName: string; onClick?: () => void }) {
  return (
    <div className="relative flex-shrink-0 ml-3">
      <button
        type="button"
        onClick={onClick}
        title="Trocar foto principal com a redonda"
        aria-label="Trocar foto principal com a foto redonda"
        className="overflow-hidden border-2 border-primary bg-background/80 text-foreground shadow-[0_18px_40px_-18px_hsl(var(--primary)/0.75)] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] rounded-full h-20 w-20 hover:scale-105 active:scale-95"
      >
        {avatarSrc ? (
          <img src={avatarSrc} alt={fullName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center text-foreground font-bold text-lg">
            {fullName?.[0]?.toUpperCase() || '?'}
          </div>
        )}
      </button>
    </div>
  );
}

interface ProfileHeaderProps {
  profile: {
    bio?: string | null;
    id: string;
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
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useUser();
  const { data: adminInfo } = useAdminCheck(profile.user_id);
  const { accounts } = useSavedAccounts();
  
  // Register visit (only for other users' profiles)
  useRegisterVisit(
    !isOwnProfile ? profile.id : undefined,
    user?.id
  );

  const showAccountSwitcher = adminInfo?.isAdmin || accounts.length > 0;
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingAbout, setEditingAbout] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [editType, setEditType] = useState<'name' | 'location'>('name');
  const [uploading, setUploading] = useState(false);
  const [localAvatarUrl, setLocalAvatarUrl] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [photosSwapped, setPhotosSwapped] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { editFile, dialog: mediaEditorDialog } = useMediaEditor();

  useEffect(() => {
    const fetchUserEmail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) setUserEmail(user.email);
    };
    if (isOwnProfile) fetchUserEmail();
  }, [isOwnProfile]);

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const rawFile = event.target.files?.[0];
      event.target.value = "";
      if (!rawFile || uploading) return;

      if (!rawFile.type.startsWith('image/')) {
        toast({ title: "Erro", description: "Selecione apenas imagens", variant: "destructive" });
        return;
      }
      if (rawFile.size > 15 * 1024 * 1024) {
        toast({ title: "Erro", description: "Máximo 15MB", variant: "destructive" });
        return;
      }

      const edited = await editFile(rawFile, "image", { title: "Foto de perfil" });
      if (!edited) return;
      const file = edited.file;

      setUploading(true);
      toast({ title: "Carregando...", description: "Fazendo upload da nova foto" });

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!user || userError) throw new Error('Usuário não autenticado');

      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const timestamp = Date.now();
      const filePath = `${user.id}/avatar_${timestamp}_${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file, { cacheControl: '0', contentType: file.type });
      if (uploadError) throw new Error(`Erro no upload: ${uploadError.message}`);

      const { data: { publicUrl } } = supabase.storage.from('user-content').getPublicUrl(filePath);
      const urlWithCacheBust = `${publicUrl}?t=${timestamp}`;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user.id);
      if (updateError) throw new Error(`Erro ao salvar: ${updateError.message}`);

      setLocalAvatarUrl(urlWithCacheBust);
      await queryClient.invalidateQueries({ queryKey: ['profile'] });
      await queryClient.invalidateQueries({ queryKey: ['optimized-profile'] });
      toast({ title: "Sucesso", description: "Foto atualizada!" });
      onAvatarUpdate?.(publicUrl);
      onProfileUpdate?.();
    } catch (error: any) {
      toast({ title: "Erro", description: error.message || 'Falha ao atualizar foto', variant: "destructive" });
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
      toast({ title: "Logout", description: "Desconectado com sucesso" });
      navigate("/login");
    } catch {
      toast({ title: "Erro", description: "Falha ao desconectar", variant: "destructive" });
    }
  };

  const finalAvatarSrc = localAvatarUrl || profile.avatar_url || undefined;
  const isCouple = Boolean(profile.is_couple && (finalAvatarSrc || profile.partner_avatar_url));

  // Compute which photo goes where based on swap state
  const mainPhoto = photosSwapped
    ? (profile.is_couple ? profile.partner_avatar_url || finalAvatarSrc : finalAvatarSrc)
    : finalAvatarSrc;
  const roundPhoto = photosSwapped
    ? finalAvatarSrc
    : (profile.is_couple ? profile.partner_avatar_url || finalAvatarSrc : finalAvatarSrc);
  const mainName = photosSwapped && profile.is_couple
    ? profile.full_name
    : profile.full_name;
  const roundName = photosSwapped
    ? profile.full_name
    : (profile.is_couple ? profile.partner_name || profile.full_name : profile.full_name);

  const SettingsMenu = () => (
    <div className="absolute top-4 right-4 flex items-center gap-2 z-30">
      {showAccountSwitcher && <AccountSwitcher />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="cursor-pointer bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors" aria-label="Configurações do perfil">
            <Settings className="h-6 w-6 text-white" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48 border-white/10 bg-dark text-white">
          <DropdownMenuItem onSelect={() => setAccountSettingsOpen(true)}>Minha Conta</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              if (!uploading) fileInputRef.current?.click();
            }}
          >
            {uploading ? 'Enviando...' : 'Trocar foto'}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setEditingAbout(true)}>Editar divulgação</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => navigate("/pimentas")} className="gap-2 font-semibold">
            <PepperIcon className="h-5 w-5" /> Loja
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  return (
    <div className="relative">
      {/* Hidden file input for avatar upload (kept outside the dropdown so it isn't unmounted) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarChange}
        disabled={uploading}
      />
      {/* Hero Image */}
      <div className="relative h-[65vh]">
        <div className="absolute inset-0">
          {isCouple ? (
            <>
              <CoupleAvatarDisplay
                primaryAvatar={finalAvatarSrc!}
                partnerAvatar={profile.partner_avatar_url}
                primaryName={profile.full_name}
                partnerName={profile.partner_name}
              />
              {isOwnProfile && <SettingsMenu />}
            </>
          ) : mainPhoto ? (
            <>
              <img
                key={mainPhoto}
                src={mainPhoto}
                alt={mainName}
                className="w-full h-full object-cover transition-opacity duration-500"
                loading="eager"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!mainPhoto.includes('retry=1')) {
                    try {
                      const url = new URL(mainPhoto);
                      url.searchParams.set('retry', '1');
                      target.src = url.toString();
                    } catch {
                      target.src = `${mainPhoto}?retry=1`;
                    }
                  } else {
                    target.style.display = 'none';
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/80" />
              {isOwnProfile && <SettingsMenu />}
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900">
              {isOwnProfile && <SettingsMenu />}
            </div>
          )}
        </div>

        {/* Bottom overlay with avatar circle + blurred photos */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {/* Name and location */}
          <div className="mb-3">
            <h1 className="text-2xl font-bold text-white">{profile.full_name || 'Usuário'}</h1>
            {profile.is_couple && profile.partner_name && (
              <h2 className="text-lg text-gray-200">& {profile.partner_name}</h2>
            )}
            <div className="flex items-center text-gray-300 mt-1">
              <MapPin className="h-4 w-4 mr-1" />
              <span className="text-xs">
                {profile.city || 'Cidade não informada'}
                {profile.state?.trim() && `, ${profile.state}`}
              </span>
            </div>
          </div>

          {/* Row with blurred photos + round avatar */}
          <div className="flex items-end justify-between">
            {/* Wallet button */}
            {isOwnProfile && (
              <button 
                onClick={() => navigate('/balance')} 
                className="bg-black/50 p-2 rounded-full hover:bg-black/70 transition-colors mb-1"
              >
                <Wallet className="h-4 w-4 text-white" />
              </button>
            )}
            
            {/* Private gallery preview (5 blurred photos) */}
            <div className="flex-1 flex justify-center">
              <PrivateGalleryPreview profileId={profile.id} isOwnProfile={isOwnProfile} />
            </div>

            {/* Round avatar in the corner - click swaps with main photo */}
            <AvatarToggle 
              avatarSrc={roundPhoto} 
              fullName={roundName}
              onClick={() => setPhotosSwapped((s) => !s)}
            />
          </div>
        </div>
      </div>

      {/* Interaction Bar */}
      <ProfileInteractionBar profileId={profile.id} isOwnProfile={isOwnProfile} />

      <ProfileAbout
        userId={profile.user_id}
        bio={profile.bio}
        isOwnProfile={isOwnProfile}
        editing={editingAbout}
        onEditingChange={setEditingAbout}
        onSaved={onProfileUpdate}
      />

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
      {mediaEditorDialog}
    </div>
  );
}
