-- Add UPDATE policy so admins can persist their own color changes
-- (Without this, updates to user_roles are blocked by RLS)

CREATE POLICY "Admins can update their own admin role row"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  AND role = 'admin'
)
WITH CHECK (
  auth.uid() = user_id
  AND role = 'admin'
);
