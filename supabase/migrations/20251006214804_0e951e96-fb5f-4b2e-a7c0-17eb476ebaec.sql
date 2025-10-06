-- Correção completa do sistema de grupos

-- 1. Recriar função handle_group_creation com ON CONFLICT DO NOTHING
CREATE OR REPLACE FUNCTION public.handle_group_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Add creator as admin of the group with ON CONFLICT to avoid duplicates
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (NEW.id, NEW.creator_id, 'admin')
  ON CONFLICT (group_id, user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- 2. Garantir que o trigger existe
DROP TRIGGER IF EXISTS trg_user_groups_handle_creation ON public.user_groups;
CREATE TRIGGER trg_user_groups_handle_creation
  AFTER INSERT ON public.user_groups
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_group_creation();

-- 3. Recriar função update_group_member_count
CREATE OR REPLACE FUNCTION public.update_group_member_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.user_groups 
    SET member_count = member_count + 1
    WHERE id = NEW.group_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.user_groups 
    SET member_count = GREATEST(member_count - 1, 0)
    WHERE id = OLD.group_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 4. Garantir que o trigger de contagem existe
DROP TRIGGER IF EXISTS trg_group_members_update_count ON public.group_members;
CREATE TRIGGER trg_group_members_update_count
  AFTER INSERT OR DELETE ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_group_member_count();

-- 5. Recriar função check_group_member_limit com verificação melhorada
CREATE OR REPLACE FUNCTION public.check_group_member_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_count integer;
  max_limit integer;
BEGIN
  -- Get current member count and max limit
  SELECT member_count, max_members 
  INTO current_count, max_limit
  FROM user_groups 
  WHERE id = NEW.group_id;
  
  -- Check if adding this member would exceed the limit
  IF current_count >= max_limit THEN
    RAISE EXCEPTION 'Grupo já atingiu o limite máximo de % membros', max_limit;
  END IF;
  
  RETURN NEW;
END;
$$;

-- 6. Garantir que o trigger de limite existe
DROP TRIGGER IF EXISTS trg_check_group_member_limit ON public.group_members;
CREATE TRIGGER trg_check_group_member_limit
  BEFORE INSERT ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.check_group_member_limit();

-- 7. Criar índice único para evitar duplicatas em group_members
CREATE UNIQUE INDEX IF NOT EXISTS idx_group_members_unique 
ON public.group_members(group_id, user_id);

-- 8. Adicionar constraint check para member_count
ALTER TABLE public.user_groups 
DROP CONSTRAINT IF EXISTS check_member_count_positive;

ALTER TABLE public.user_groups 
ADD CONSTRAINT check_member_count_positive 
CHECK (member_count >= 0);

-- 9. Corrigir contagens existentes que possam estar incorretas
UPDATE public.user_groups ug
SET member_count = (
  SELECT COUNT(*) 
  FROM public.group_members gm 
  WHERE gm.group_id = ug.id
)
WHERE member_count != (
  SELECT COUNT(*) 
  FROM public.group_members gm 
  WHERE gm.group_id = ug.id
);