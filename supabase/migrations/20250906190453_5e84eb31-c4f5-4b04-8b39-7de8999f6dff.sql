-- Fix critical security vulnerability in profiles table
-- Current policy allows anonymous access to profiles with public privacy settings
-- This exposes sensitive personal data to unauthenticated users

-- Drop the vulnerable policy
DROP POLICY IF EXISTS "Users can view profiles with proper privacy v3" ON public.profiles;

-- Create new secure policy that requires authentication
CREATE POLICY "Authenticated users can view profiles with privacy controls" ON public.profiles
FOR SELECT USING (
  -- Users can always see their own profile
  auth.uid() = user_id 
  OR 
  -- Authenticated users can see public profiles (anonymous users cannot)
  (
    auth.uid() IS NOT NULL 
    AND privacy_settings IS NOT NULL 
    AND (privacy_settings ->> 'bio'::text) = 'public'::text
  )
);

-- Log security fix in audit log
DO $$
BEGIN
  -- This will help track that the security fix was applied
  RAISE NOTICE 'Security vulnerability fixed: Profiles table now requires authentication for access';
END $$;