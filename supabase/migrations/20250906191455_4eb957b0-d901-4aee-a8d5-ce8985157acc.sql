-- Fix critical security vulnerability in public_profiles view
-- Since views cannot have RLS, we need to recreate it with security built-in

-- Drop the existing unsafe view
DROP VIEW IF EXISTS public.public_profiles;

-- Recreate the view with authentication requirement built into the query
CREATE OR REPLACE VIEW public.public_profiles AS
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
  RAISE NOTICE 'Security fix applied: public_profiles view now requires authentication and respects privacy settings';
END $$;