-- Corrigir problema de recursão infinita na política RLS de user_rooms
-- Primeiro, vamos remover a política problemática e criar uma função de segurança definer

-- Função de segurança definer para verificar se o usuário é membro da sala
CREATE OR REPLACE FUNCTION public.check_room_access(room_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se é criador
  IF EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_uuid AND creator_id = user_uuid
  ) THEN
    RETURN true;
  END IF;
  
  -- Verificar se é membro
  IF EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_uuid AND user_id = user_uuid
  ) THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;

-- Remover política problemática
DROP POLICY IF EXISTS "Users can view public rooms and rooms they are members of" ON public.user_rooms;

-- Criar nova política sem recursão
CREATE POLICY "Users can view accessible rooms v2" 
ON public.user_rooms 
FOR SELECT 
USING (
  room_type = 'public' OR 
  creator_id = auth.uid() OR 
  is_room_member(id, auth.uid())
);

-- Verificar se a política de INSERT tem limite correto
DROP POLICY IF EXISTS "Users can create their own rooms" ON public.user_rooms;

CREATE POLICY "Users can create own rooms v2"
ON public.user_rooms
FOR INSERT
WITH CHECK (
  auth.uid() = creator_id AND
  (SELECT COUNT(*) FROM public.user_rooms WHERE creator_id = auth.uid()) < 2
);