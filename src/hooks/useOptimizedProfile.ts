import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  age: number;
  bio: string;
  city: string;
  state: string;
  avatar_url: string;
  is_verified?: boolean;
  is_premium?: boolean;
  referral_code?: string;
  created_at: string;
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
      
      // Fetch profile and photos in parallel
      const [profileResponse, photosResponse] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single(),
        supabase
          .from('gallery_photos')
          .select('*')
          .eq('profile_id', userId)
          .order('created_at', { ascending: false })
      ]);

      if (profileResponse.error && profileResponse.error.code !== 'PGRST116') {
        console.error('Profile fetch error:', profileResponse.error);
      }

      if (photosResponse.error) {
        console.error('Photos fetch error:', photosResponse.error);
      }

      if (profileResponse.data) {
        setProfile(profileResponse.data as Profile);
      }
      
      if (photosResponse.data) {
        setPhotos(photosResponse.data as Photo[]);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar o perfil",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [userId, toast]);

  // Navigation handlers
  const handleEditProfile = useCallback(() => {
    navigate('/edit-profile');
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
    handleEditProfile,
    handleEditDivulgacao,
    handleBalance,
    handleWithdraw,
    refetch: fetchProfile
  };
}