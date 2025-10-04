-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS on_group_created ON public.user_groups;
DROP TRIGGER IF EXISTS on_group_member_added ON public.group_members;
DROP TRIGGER IF EXISTS on_group_member_removed ON public.group_members;
DROP TRIGGER IF EXISTS check_member_limit ON public.group_members;

-- Drop existing functions if they exist
DROP FUNCTION IF EXISTS public.handle_group_creation() CASCADE;
DROP FUNCTION IF EXISTS public.update_group_member_count() CASCADE;
DROP FUNCTION IF EXISTS public.check_group_member_limit() CASCADE;

-- Function to add creator as admin when group is created
CREATE OR REPLACE FUNCTION public.handle_group_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Add creator as admin of the group
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (NEW.id, NEW.creator_id, 'admin');
  
  RETURN NEW;
END;
$$;

-- Function to update member count when members are added/removed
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
    SET member_count = member_count - 1
    WHERE id = OLD.group_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Function to check member limit before adding
CREATE OR REPLACE FUNCTION public.check_group_member_limit()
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

-- Create triggers
CREATE TRIGGER on_group_created
  AFTER INSERT ON public.user_groups
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_group_creation();

CREATE TRIGGER on_group_member_added
  AFTER INSERT ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_group_member_count();

CREATE TRIGGER on_group_member_removed
  AFTER DELETE ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_group_member_count();

CREATE TRIGGER check_member_limit
  BEFORE INSERT ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.check_group_member_limit();