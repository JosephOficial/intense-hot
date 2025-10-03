-- Atualizar policy para permitir 2 grupos por usuário
DROP POLICY IF EXISTS "Users can create groups with limit" ON public.user_groups;

CREATE POLICY "Users can create groups with limit"
ON public.user_groups
FOR INSERT
WITH CHECK (
  auth.uid() = creator_id AND
  (SELECT count(*) FROM user_groups WHERE creator_id = auth.uid()) < 2
);

-- Garantir que max_members seja 10 por padrão
ALTER TABLE public.user_groups 
ALTER COLUMN max_members SET DEFAULT 10;

-- Atualizar constraint para máximo de 10 membros
CREATE OR REPLACE FUNCTION check_group_member_limit()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT member_count FROM user_groups WHERE id = NEW.group_id) >= 10 THEN
    RAISE EXCEPTION 'Grupo já atingiu o limite máximo de 10 membros';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_member_limit_trigger ON group_members;
CREATE TRIGGER check_member_limit_trigger
BEFORE INSERT ON group_members
FOR EACH ROW
EXECUTE FUNCTION check_group_member_limit();