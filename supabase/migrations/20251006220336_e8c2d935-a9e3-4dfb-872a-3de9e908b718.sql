-- Adicionar foreign key constraints para friend_requests com profiles
ALTER TABLE public.friend_requests
DROP CONSTRAINT IF EXISTS friend_requests_sender_id_fkey,
DROP CONSTRAINT IF EXISTS friend_requests_receiver_id_fkey;

-- Adicionar constraint que referencia user_id da tabela profiles
ALTER TABLE public.friend_requests
ADD CONSTRAINT friend_requests_sender_id_fkey 
  FOREIGN KEY (sender_id) 
  REFERENCES auth.users(id) 
  ON DELETE CASCADE;

ALTER TABLE public.friend_requests
ADD CONSTRAINT friend_requests_receiver_id_fkey 
  FOREIGN KEY (receiver_id) 
  REFERENCES auth.users(id) 
  ON DELETE CASCADE;