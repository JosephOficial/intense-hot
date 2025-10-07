-- Função para aceitar solicitações mútuas automaticamente
CREATE OR REPLACE FUNCTION public.handle_mutual_friend_requests()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  mutual_request_id uuid;
BEGIN
  -- Verificar se existe uma solicitação pendente do receptor para o remetente
  SELECT id INTO mutual_request_id
  FROM friend_requests
  WHERE sender_id = NEW.receiver_id
    AND receiver_id = NEW.sender_id
    AND status = 'pending';
  
  -- Se encontrou uma solicitação mútua, aceitar ambas
  IF mutual_request_id IS NOT NULL THEN
    -- Aceitar a solicitação existente
    UPDATE friend_requests
    SET status = 'accepted', updated_at = NOW()
    WHERE id = mutual_request_id;
    
    -- Aceitar a nova solicitação
    NEW.status := 'accepted';
    NEW.updated_at := NOW();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger para executar antes de inserir nova solicitação
DROP TRIGGER IF EXISTS mutual_friend_requests_trigger ON friend_requests;
CREATE TRIGGER mutual_friend_requests_trigger
  BEFORE INSERT ON friend_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_mutual_friend_requests();