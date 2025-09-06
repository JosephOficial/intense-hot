-- Fix critical security vulnerability in public_profiles view
-- Currently allows anonymous access to all profile data

-- Enable Row Level Security on public_profiles view
ALTER TABLE public.public_profiles ENABLE ROW LEVEL SECURITY;

-- Create policy to require authentication for viewing public profiles
CREATE POLICY "Authenticated users can view public profiles" ON public.public_profiles
FOR SELECT USING (
  -- Only authenticated users can access public profile data
  auth.uid() IS NOT NULL
);

-- Log security fix
DO $$
BEGIN
  RAISE NOTICE 'Security fix applied: public_profiles view now requires authentication';
END $$;