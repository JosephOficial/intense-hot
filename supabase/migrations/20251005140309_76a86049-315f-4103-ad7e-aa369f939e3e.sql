-- Create a stable SECURITY DEFINER helper to count groups by user
CREATE OR REPLACE FUNCTION public.user_group_count(_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::int FROM public.user_groups WHERE creator_id = _user_id;
$$;

-- Replace INSERT policy to use the helper instead of self-referencing subquery
DROP POLICY IF EXISTS "Users can create groups with limit" ON public.user_groups;
CREATE POLICY "Users can create groups with limit"
ON public.user_groups
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = creator_id
  AND public.user_group_count(auth.uid()) < 2
);
