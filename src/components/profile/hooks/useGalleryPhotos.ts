import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Photo } from "../types";

export function useGalleryPhotos(userId: string | undefined) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (userId && userId !== ':userId' && userId.match(/^[0-9a-fA-F-]{36}$/)) {
      getPhotos();
    }
  }, [userId]);

  const getPhotos = async () => {
    try {
      if (!userId || userId === ':userId' || !userId.match(/^[0-9a-fA-F-]{36}$/)) {
        return;
      }
      
      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('profile_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setPhotos(data as Photo[] || []);
    } catch (error) {
      console.error('Error fetching photos:', error);
      toast({
        title: "Error",
        description: "Failed to load photos",
        variant: "destructive",
      });
    }
  };

  return { photos, refreshPhotos: getPhotos };
}