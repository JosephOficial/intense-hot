-- Tabela para persistir os últimos visitantes de cada sala/grupo
CREATE TABLE public.room_visitors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  avatar_url TEXT,
  full_name TEXT,
  joined_at TIMESTAMPTZ DEFAULT now(),
  last_seen_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Índice para buscar os últimos 7 por grupo rapidamente
CREATE INDEX idx_room_visitors_group_last_seen ON public.room_visitors(group_id, last_seen_at DESC);

-- Enable RLS
ALTER TABLE public.room_visitors ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Anyone can read room visitors" 
ON public.room_visitors FOR SELECT USING (true);

CREATE POLICY "Users can insert their own visitor record" 
ON public.room_visitors FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own visitor record" 
ON public.room_visitors FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own visitor record" 
ON public.room_visitors FOR DELETE USING (auth.uid() = user_id);