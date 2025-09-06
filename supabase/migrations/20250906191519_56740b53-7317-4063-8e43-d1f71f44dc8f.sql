-- Fix security definer view issue
-- Recreate the view without security definer properties

-- Drop and recreate the view with explicit security invoker
DROP VIEW IF EXISTS public.public_profiles;

-- Create view with security invoker (default, but being explicit)
CREATE VIEW public.public_profiles 
WITH (security_invoker = true) AS
SELECT 
  id,
  user_id,
  full_name,
  avatar_url,
  bio,
  city,
  state,
  interests,
  partner_name,
  partner_avatar_url,
  is_couple,
  availability_status,
  average_rating,
  rating_count,
  created_at
FROM public.profiles
WHERE 
  -- Only show profiles to authenticated users
  auth.uid() IS NOT NULL
  AND (
    -- User can see their own profile
    user_id = auth.uid()
    OR 
    -- Or profiles with public privacy settings
    (privacy_settings IS NOT NULL AND (privacy_settings ->> 'bio') = 'public')
  );

-- Log security fix
DO $$
BEGIN
  RAISE NOTICE 'Security definer view issue fixed: public_profiles now uses security invoker';
END $$;