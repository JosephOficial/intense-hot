-- Atualiza o trigger para também deletar o usuário do auth.users
CREATE OR REPLACE FUNCTION public.cleanup_user_data()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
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
  
  -- Deletar solicitações de amizade
  DELETE FROM public.friend_requests 
  WHERE sender_id = OLD.user_id OR receiver_id = OLD.user_id;
  
  -- Deletar o usuário da tabela auth.users (isso força o logout)
  DELETE FROM auth.users 
  WHERE id = OLD.user_id;
  
  RETURN OLD;
END;
$function$;