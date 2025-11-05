import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface UserSticker {
  id: string;
  user_id: string;
  sticker_url: string;
  sticker_name: string | null;
  created_at: string;
  is_favorite: boolean;
}

export function useUserStickers() {
  const queryClient = useQueryClient();

  // Buscar figurinhas do usuário
  const { data: stickers, isLoading } = useQuery({
    queryKey: ['user-stickers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_stickers')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as UserSticker[];
    }
  });

  // Upload de figurinha
  const uploadSticker = useMutation({
    mutationFn: async (file: File) => {
      // 1. Validar tamanho (100KB máximo - regra WhatsApp)
      if (file.size > 100 * 1024) {
        throw new Error('Arquivo muito grande. Máximo: 100KB');
      }

      // 2. Validar formato (apenas PNG e WEBP)
      const allowedTypes = ['image/webp', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Formato inválido. Use apenas PNG ou WEBP');
      }

      // 3. Validar dimensões (512x512px - regra WhatsApp)
      const img = new Image();
      const imageLoadPromise = new Promise((resolve, reject) => {
        img.onload = () => resolve(true);
        img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      });
      img.src = URL.createObjectURL(file);
      await imageLoadPromise;

      if (img.width !== 512 || img.height !== 512) {
        URL.revokeObjectURL(img.src);
        throw new Error('Dimensões inválidas. Use 512x512 pixels');
      }
      URL.revokeObjectURL(img.src);

      // 4. Gerar nome único
      const fileExt = file.name.split('.').pop();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

      // 5. Upload para storage
      const { error: uploadError } = await supabase.storage
        .from('stickers')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 6. Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('stickers')
        .getPublicUrl(filePath);

      // 7. Salvar no banco
      const { data, error: dbError } = await supabase
        .from('user_stickers')
        .insert({
          user_id: user.id,
          sticker_url: publicUrl,
          sticker_name: file.name
        })
        .select()
        .single();

      if (dbError) throw dbError;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-stickers'] });
      toast.success('Figurinha adicionada!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao adicionar figurinha');
    }
  });

  // Deletar figurinha
  const deleteSticker = useMutation({
    mutationFn: async (stickerId: string) => {
      const { error } = await supabase
        .from('user_stickers')
        .delete()
        .eq('id', stickerId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-stickers'] });
      toast.success('Figurinha removida');
    },
    onError: () => {
      toast.error('Erro ao remover figurinha');
    }
  });

  return {
    stickers: stickers || [],
    isLoading,
    uploadSticker,
    deleteSticker
  };
}
