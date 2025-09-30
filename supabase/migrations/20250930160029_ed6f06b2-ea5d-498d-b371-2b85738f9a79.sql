-- Corrigir search_path warnings nas novas funções criadas

-- Recriar a função check_sender_exists com search_path seguro
CREATE OR REPLACE FUNCTION public.check_sender_exists()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se o perfil do sender existe
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = NEW.sender_id
  ) THEN
    RAISE EXCEPTION 'Sender profile does not exist';
  END IF;
  
  -- Verificar se o perfil do receiver existe (para direct messages)
  IF TG_TABLE_NAME = 'direct_messages' AND NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = NEW.receiver_id
  ) THEN
    RAISE EXCEPTION 'Receiver profile does not exist';
  END IF;
  
  RETURN NEW;
END;
$$;