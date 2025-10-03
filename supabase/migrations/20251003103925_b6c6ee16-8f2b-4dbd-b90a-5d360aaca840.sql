-- Corrigir search_path da função de validação
CREATE OR REPLACE FUNCTION check_group_member_limit()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (SELECT member_count FROM user_groups WHERE id = NEW.group_id) >= 10 THEN
    RAISE EXCEPTION 'Grupo já atingiu o limite máximo de 10 membros';
  END IF;
  RETURN NEW;
END;
$$;