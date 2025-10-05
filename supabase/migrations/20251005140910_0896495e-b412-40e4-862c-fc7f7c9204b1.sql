-- Create RPC to create a group under SECURITY DEFINER to avoid RLS edge cases
CREATE OR REPLACE FUNCTION public.create_user_group(
  p_name text,
  p_description text DEFAULT NULL,
  p_image_url text DEFAULT NULL,
  p_is_private boolean DEFAULT false,
  p_max_members integer DEFAULT 10
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_group public.user_groups%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Enforce creator limit using definer privileges (bypass RLS safely)
  IF public.user_group_count(auth.uid()) >= 2 THEN
    RAISE EXCEPTION 'Grupo já atingiu o limite de criação por usuário (2)';
  END IF;

  INSERT INTO public.user_groups (name, description, image_url, creator_id, is_private, max_members)
  VALUES (
    p_name,
    NULLIF(p_description, ''),
    NULLIF(p_image_url, ''),
    auth.uid(),
    COALESCE(p_is_private, false),
    COALESCE(p_max_members, 10)
  )
  RETURNING * INTO new_group;

  RETURN to_jsonb(new_group);
END;
$$;

-- Allow only authenticated users to execute
REVOKE ALL ON FUNCTION public.create_user_group(text, text, text, boolean, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_user_group(text, text, text, boolean, integer) TO authenticated;