-- Criar tabela para figurinhas personalizadas do usuário
CREATE TABLE IF NOT EXISTS public.user_stickers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sticker_url TEXT NOT NULL,
  sticker_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_favorite BOOLEAN DEFAULT FALSE
);

-- Habilitar RLS
ALTER TABLE public.user_stickers ENABLE ROW LEVEL SECURITY;

-- Usuários podem ver suas próprias figurinhas
CREATE POLICY "users_view_own_stickers" ON public.user_stickers
  FOR SELECT USING (auth.uid() = user_id);

-- Usuários podem adicionar figurinhas (limite de 50)
CREATE POLICY "users_insert_stickers" ON public.user_stickers
  FOR INSERT WITH CHECK (
    auth.uid() = user_id 
    AND (SELECT COUNT(*) FROM public.user_stickers WHERE user_id = auth.uid()) < 50
  );

-- Usuários podem deletar suas figurinhas
CREATE POLICY "users_delete_stickers" ON public.user_stickers
  FOR DELETE USING (auth.uid() = user_id);

-- Criar bucket público para figurinhas
INSERT INTO storage.buckets (id, name, public) 
VALUES ('stickers', 'stickers', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: usuários podem fazer upload
CREATE POLICY "users_upload_stickers" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'stickers' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Policy: todos podem ver figurinhas públicas
CREATE POLICY "public_stickers_access" ON storage.objects
  FOR SELECT USING (bucket_id = 'stickers');

-- Policy: usuários podem deletar suas figurinhas
CREATE POLICY "users_delete_own_stickers" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'stickers' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );