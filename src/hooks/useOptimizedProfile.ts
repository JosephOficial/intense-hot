import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Profile {
  id: string;
  user_id: string;
  username?: string;
  full_name: string;
  age?: number;
  bio?: string | null;
  city?: string | null;
  state?: string | null;
  avatar_url?: string | null;
  is_couple: boolean;
  partner_name?: string | null;
  partner_age?: number | null;
  partner_avatar_url?: string | null;
  is_verified?: boolean;
  is_premium?: boolean;
  referral_code?: string;
  referrals?: number;
  created_at?: string;
  marital_status?: string;
  interests?: string[];
  contact_info?: any;
  privacy_settings?: any;
  rating_sum?: number;
  rating_count?: number;
  average_rating?: number;
  availability_status?: string;
  creator_profile_id?: string | null;
}

export interface Photo {
  id: string;
  photo_url: string;
  profile_id: string;
  created_at: string;
}

export function useOptimizedProfile() {
  const user = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  // Memoize user ID to prevent unnecessary re-renders
  const userId = useMemo(() => user?.id, [user?.id]);

  const fetchProfile = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      
      // Fetch profile first to get correct profile.id
      const profileResponse = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (profileResponse.error) {
        if (profileResponse.error.code === 'PGRST116') {
          console.log('No profile found for user:', userId);
          setProfile(null);
          setPhotos([]);
          return;
        } else {
          console.error('Profile fetch error:', profileResponse.error);
          throw profileResponse.error;
        }
      }

      const profileData = profileResponse.data;

      // Now fetch photos using profile.id
      const photosResponse = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', profileData.id)
        .order('created_at', { ascending: false });

      if (profileResponse.error) {
        if (profileResponse.error.code === 'PGRST116') {
          // No profile found - this is expected for new users
          console.log('No profile found for user:', userId);
          setProfile(null);
          return;
        } else {
          console.error('Profile fetch error:', profileResponse.error);
          throw profileResponse.error;
        }
      }

      if (photosResponse.error) {
        console.error('Photos fetch error:', photosResponse.error);
        // Don't throw error for photos - profile can still be shown
      }

      if (profileResponse.data) {
        // Ensure all required fields have safe default values
        const profileData = profileResponse.data;
        const safeProfile: Profile = {
          ...profileData,
          full_name: profileData.full_name || 'Usuário',
          age: profileData.age || 18,
          city: profileData.city || '',
          state: profileData.state || '',
          is_couple: profileData.is_couple || false,
          partner_name: profileData.partner_name || null,
          avatar_url: profileData.avatar_url || null,
          bio: profileData.bio || null,
          referral_code: (profileData as any).referral_code || undefined,
          referrals: (profileData as any).referrals || 0,
          created_at: profileData.created_at || new Date().toISOString(),
        };
        
        setProfile(safeProfile);
      }
      
      if (photosResponse.data) {
        setPhotos(photosResponse.data as Photo[]);
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      
      // More specific error messages
      let errorMessage = "Não foi possível carregar o perfil";
      if (error.message?.includes('permission denied')) {
        errorMessage = "Sem permissão para acessar este perfil";
      } else if (error.message?.includes('network')) {
        errorMessage = "Erro de conexão. Verifique sua internet";
      }
      
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive",
      });
      
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [userId, toast]);

  const updateAvatar = useCallback(async (file: File) => {
    if (!userId || !profile) return false;

    try {
      // Validate file
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erro",
          description: "Por favor, selecione apenas arquivos de imagem",
          variant: "destructive",
        });
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB",
          variant: "destructive",
        });
        return false;
      }

      toast({
        title: "Carregando...",
        description: "Fazendo upload da nova foto",
      });

      const fileExt = file.name.split('.').pop();
      const filePath = `${userId}/${crypto.randomUUID()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file, { 
          upsert: true, 
          contentType: file.type, 
          cacheControl: '3600' 
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      // Update database
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', userId);

      if (updateError) {
        throw updateError;
      }

      // Update local state immediately
      setProfile(prev => prev ? { ...prev, avatar_url: publicUrl } : null);

      toast({
        title: "Sucesso",
        description: "Foto de perfil atualizada com sucesso",
      });

      return true;
    } catch (error: any) {
      console.error('Avatar update error:', error);
      toast({
        title: "Erro",
        description: `Falha ao atualizar foto de perfil: ${error.message || 'Erro desconhecido'}`,
        variant: "destructive",
      });
      return false;
    }
  }, [userId, profile, toast]);

  const updateProfile = useCallback(async (updates: Partial<Profile>) => {
    if (!userId || !profile) return false;

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', userId);

      if (error) throw error;

      // Update local state
      setProfile(prev => prev ? { ...prev, ...updates } : null);

      return true;
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar perfil",
        variant: "destructive",
      });
      return false;
    }
  }, [userId, profile, toast]);

  // Navigation handlers
  const handleEditProfile = useCallback(() => {
    navigate('/register');
  }, [navigate]);

  const handleEditDivulgacao = useCallback(() => {
    navigate('/edit-divulgacao');
  }, [navigate]);

  const handleBalance = useCallback(() => {
    navigate('/balance');
  }, [navigate]);

  const handleWithdraw = useCallback(() => {
    navigate('/withdraw');
  }, [navigate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    photos,
    loading,
    updateAvatar,
    updateProfile,
    handleEditProfile,
    handleEditDivulgacao,
    handleBalance,
    handleWithdraw,
    refetch: fetchProfile
  };
}