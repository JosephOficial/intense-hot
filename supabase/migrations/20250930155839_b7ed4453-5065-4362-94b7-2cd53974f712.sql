-- Implementar exclusão em cascata para quando uma conta for deletada

-- 1. Adicionar ON DELETE CASCADE para profiles
-- Isso garante que quando um usuário for deletado da auth.users, o perfil também será
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_user_id_fkey,
ADD CONSTRAINT profiles_user_id_fkey 
  FOREIGN KEY (user_id) 
  REFERENCES auth.users(id) 
  ON DELETE CASCADE;

-- 2. Adicionar triggers para limpar dados relacionados quando um profile for deletado
CREATE OR REPLACE FUNCTION public.cleanup_user_data()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Deletar mensagens diretas
  DELETE FROM public.direct_messages 
  WHERE sender_id = OLD.user_id OR receiver_id = OLD.user_id;
  
  -- Deletar mensagens de grupo
  DELETE FROM public.group_messages 
  WHERE user_id = OLD.user_id;
  
  -- Deletar mensagens de sala
  DELETE FROM public.messages 
  WHERE user_id = OLD.user_id;
  
  -- Deletar fotos da galeria
  DELETE FROM public.gallery_photos 
  WHERE profile_id = OLD.id;
  
  -- Deletar avaliações feitas pelo usuário
  DELETE FROM public.profile_ratings 
  WHERE rater_id = OLD.user_id OR profile_id = OLD.id;
  
  -- Deletar membros de grupo
  DELETE FROM public.group_members 
  WHERE user_id = OLD.user_id;
  
  -- Deletar membros de sala
  DELETE FROM public.room_members 
  WHERE user_id = OLD.user_id;
  
  -- Deletar grupos criados
  DELETE FROM public.user_groups 
  WHERE creator_id = OLD.user_id;
  
  -- Deletar salas criadas
  DELETE FROM public.user_rooms 
  WHERE creator_id = OLD.user_id;
  
  -- Deletar configurações biométricas
  DELETE FROM public.user_biometric_settings 
  WHERE user_id = OLD.user_id;
  
  -- Deletar PINs
  DELETE FROM public.user_pins 
  WHERE user_id = OLD.user_id;
  
  -- Deletar perfil de criador se existir
  DELETE FROM public.creator_profiles 
  WHERE user_id = OLD.user_id;
  
  -- Deletar informações bancárias
  DELETE FROM public.secure_banking_info 
  WHERE user_id = OLD.user_id;
  
  -- Deletar saques
  DELETE FROM public.creator_withdrawals 
  WHERE user_id = OLD.user_id;
  
  -- Deletar saldo de criador
  DELETE FROM public.creator_balances 
  WHERE user_id = OLD.user_id;
  
  RETURN OLD;
END;
$$;

-- Criar trigger que executa antes de deletar um profile
DROP TRIGGER IF EXISTS cleanup_user_data_on_profile_delete ON public.profiles;
CREATE TRIGGER cleanup_user_data_on_profile_delete
BEFORE DELETE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.cleanup_user_data();

-- 3. Adicionar política RLS para permitir que admins deletem perfis
-- (assumindo que você tenha uma tabela de roles de admin)
CREATE POLICY "Admins can delete any profile"
ON public.profiles
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  )
);

-- 4. Garantir que mensagens com profile_data nulo sejam tratadas
-- Criar índices para melhor performance nas consultas
CREATE INDEX IF NOT EXISTS idx_direct_messages_sender ON public.direct_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_direct_messages_receiver ON public.direct_messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_group_messages_user ON public.group_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_user ON public.messages(user_id);

-- 5. Adicionar verificação para prevenir envio de mensagens de contas deletadas
CREATE OR REPLACE FUNCTION public.check_sender_exists()
RETURNS TRIGGER
LANGUAGE plpgsql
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

-- Aplicar verificação nas tabelas de mensagens
DROP TRIGGER IF EXISTS check_sender_before_insert ON public.direct_messages;
CREATE TRIGGER check_sender_before_insert
BEFORE INSERT ON public.direct_messages
FOR EACH ROW
EXECUTE FUNCTION public.check_sender_exists();

DROP TRIGGER IF EXISTS check_sender_before_insert ON public.group_messages;
CREATE TRIGGER check_sender_before_insert
BEFORE INSERT ON public.group_messages
FOR EACH ROW
EXECUTE FUNCTION public.check_sender_exists();

DROP TRIGGER IF EXISTS check_sender_before_insert ON public.messages;
CREATE TRIGGER check_sender_before_insert
BEFORE INSERT ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.check_sender_exists();