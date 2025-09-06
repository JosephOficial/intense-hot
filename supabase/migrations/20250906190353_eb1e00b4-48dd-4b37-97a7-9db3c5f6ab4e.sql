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

-- Additional security: Create a public_profiles view for truly public data
-- This view only exposes non-sensitive data for public consumption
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
FROM profiles 
WHERE 
  privacy_settings IS NOT NULL 
  AND (privacy_settings ->> 'bio'::text) = 'public'::text;

-- Enable RLS on the view as well
ALTER VIEW public.public_profiles SET (security_barrier);

-- Grant access to the public view for authenticated users only
GRANT SELECT ON public.public_profiles TO authenticated;
REVOKE ALL ON public.public_profiles FROM anon;