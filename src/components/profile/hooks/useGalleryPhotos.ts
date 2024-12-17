import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Photo } from "../types";

export function useGalleryPhotos(profileId: string | null) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const getPhotos = async () => {
      try {
        if (!profileId) {
          setPhotos([]);
          return;
        }
        
        const { data, error } = await supabase
          .from('gallery_photos')
          .select('*')
          .eq('profile_id', profileId)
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

    getPhotos();
  }, [profileId]);

  return { photos, refreshPhotos: () => {} };
}