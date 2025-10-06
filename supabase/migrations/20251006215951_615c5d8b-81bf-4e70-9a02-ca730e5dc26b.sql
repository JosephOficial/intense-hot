-- Criar tabela de solicitações de amizade
CREATE TABLE IF NOT EXISTS public.friend_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  rejected_at TIMESTAMP WITH TIME ZONE,
  
  -- Evitar solicitações duplicadas
  UNIQUE(sender_id, receiver_id)
);

-- Habilitar RLS
ALTER TABLE public.friend_requests ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can view requests they sent or received"
ON public.friend_requests
FOR SELECT
USING (
  auth.uid() = sender_id OR auth.uid() = receiver_id
);

CREATE POLICY "Users can create friend requests"
ON public.friend_requests
FOR INSERT
WITH CHECK (
  auth.uid() = sender_id
  AND sender_id != receiver_id
  AND NOT EXISTS (
    -- Verificar se não há solicitação ativa
    SELECT 1 FROM public.friend_requests
    WHERE sender_id = auth.uid()
    AND receiver_id = public.friend_requests.receiver_id
    AND (
      status = 'pending'
      OR (status = 'rejected' AND rejected_at > NOW() - INTERVAL '60 days')
    )
  )
);

CREATE POLICY "Receivers can update requests"
ON public.friend_requests
FOR UPDATE
USING (auth.uid() = receiver_id)
WITH CHECK (auth.uid() = receiver_id);

-- Função para atualizar rejected_at quando status mudar para rejected
CREATE OR REPLACE FUNCTION public.update_friend_request_rejected_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
    NEW.rejected_at = NOW();
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Trigger para rejected_at
DROP TRIGGER IF EXISTS trg_friend_request_rejected_at ON public.friend_requests;
CREATE TRIGGER trg_friend_request_rejected_at
  BEFORE UPDATE ON public.friend_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_friend_request_rejected_at();

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_friend_requests_sender ON public.friend_requests(sender_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_receiver ON public.friend_requests(receiver_id);
CREATE INDEX IF NOT EXISTS idx_friend_requests_status ON public.friend_requests(status);

-- Habilitar Realtime para notificações
ALTER PUBLICATION supabase_realtime ADD TABLE public.friend_requests;