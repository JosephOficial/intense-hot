import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "../ui/use-toast";

export function useBackgroundImage(groupId: string) {
  const [backgroundImage, setBackgroundImage] = useState<string>(
    "https://images.unsplash.com/photo-1605810230434-7631ac76ec81"
  );
  const { toast } = useToast();

  useEffect(() => {
    const fetchBackgroundImage = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('background_image')
        .eq('group_id', groupId)
        .limit(1)
        .single();

      if (!error && data?.background_image) {
        setBackgroundImage(data.background_image);
      }
    };

    fetchBackgroundImage();
  }, [groupId]);

  const handleBackgroundChange = async (url: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ background_image: url })
        .eq('group_id', groupId);

      if (error) throw error;

      setBackgroundImage(url);
      toast({
        title: "Sucesso",
        description: "Imagem de fundo atualizada com sucesso!",
      });
    } catch (error) {
      console.error('Error updating background:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar imagem de fundo",
        variant: "destructive",
      });
    }
  };

  return { backgroundImage, handleBackgroundChange };
}