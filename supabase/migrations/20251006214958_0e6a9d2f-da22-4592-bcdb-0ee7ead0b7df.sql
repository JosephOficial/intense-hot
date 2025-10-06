-- Corrigir funções sem search_path definido

-- Atualizar função user_group_count
CREATE OR REPLACE FUNCTION public.user_group_count(_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::int FROM public.user_groups WHERE creator_id = _user_id;
$$;

-- Atualizar função is_group_member
CREATE OR REPLACE FUNCTION public.is_group_member(group_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_id = group_uuid AND user_id = user_uuid
  );
END;
$$;

-- Atualizar função is_group_admin
CREATE OR REPLACE FUNCTION public.is_group_admin(group_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_id = group_uuid AND user_id = user_uuid AND role = 'admin'
  ) OR EXISTS (
    SELECT 1 FROM public.user_groups
    WHERE id = group_uuid AND creator_id = user_uuid
  );
END;
$$;

-- Atualizar função can_access_group
CREATE OR REPLACE FUNCTION public.can_access_group(group_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if group is public or user is creator/member
  RETURN EXISTS (
    SELECT 1 FROM public.user_groups 
    WHERE id = group_uuid AND (is_private = false OR creator_id = user_uuid)
  ) OR public.is_group_member(group_uuid, user_uuid);
END;
$$;