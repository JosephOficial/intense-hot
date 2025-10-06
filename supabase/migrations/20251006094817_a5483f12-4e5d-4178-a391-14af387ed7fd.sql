-- Tabela para armazenar o estado do countdown compartilhado
CREATE TABLE IF NOT EXISTS public.room_countdowns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id TEXT NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  duration_seconds INTEGER NOT NULL DEFAULT 9,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.room_countdowns ENABLE ROW LEVEL SECURITY;

-- Policy: Todos podem ver countdowns ativos
CREATE POLICY "Anyone can view active countdowns"
ON public.room_countdowns
FOR SELECT
USING (is_active = true);

-- Policy: Apenas admins da sala podem iniciar countdown
CREATE POLICY "Room admins can start countdowns"
ON public.room_countdowns
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Policy: Apenas admins da sala podem atualizar countdown
CREATE POLICY "Room admins can update countdowns"
ON public.room_countdowns
FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Índice para busca rápida por room_id
CREATE INDEX IF NOT EXISTS idx_room_countdowns_room_id ON public.room_countdowns(room_id);
CREATE INDEX IF NOT EXISTS idx_room_countdowns_active ON public.room_countdowns(is_active) WHERE is_active = true;

-- Habilitar realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_countdowns;