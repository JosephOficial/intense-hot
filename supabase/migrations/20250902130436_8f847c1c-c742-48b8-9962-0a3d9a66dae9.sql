-- Phase 2: Secure Message Access Control
-- Replace overly permissive message access with room-membership-based access

-- Drop the current overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view messages" ON public.messages;

-- Create secure message access policy
CREATE POLICY "Users can view messages in accessible rooms" 
ON public.messages 
FOR SELECT 
USING (
  -- User can view messages in public rooms they have access to
  EXISTS (
    SELECT 1 FROM public.user_rooms ur
    WHERE ur.id::text = messages.room_id 
    AND (
      ur.room_type = 'public' OR
      ur.creator_id = auth.uid() OR
      public.is_room_member(ur.id, auth.uid())
    )
  )
);

-- Phase 3: Protect User Profile Privacy
-- Fix profiles RLS policy to ensure proper privacy when privacy_settings is NULL

-- Drop existing problematic policy
DROP POLICY IF EXISTS "Users can view profiles based on privacy settings" ON public.profiles;

-- Create secure profile viewing policy
CREATE POLICY "Users can view profiles with proper privacy v2" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() = user_id OR  -- Users can always see their own profile
  (
    -- For other profiles, check privacy settings more securely
    privacy_settings IS NOT NULL AND
    (privacy_settings ->> 'bio')::text = 'public' AND
    (privacy_settings ->> 'contact')::text = 'public'
  ) OR
  (
    -- If privacy_settings is NULL, only show basic public info to authenticated users
    privacy_settings IS NULL AND 
    auth.uid() IS NOT NULL AND
    -- But hide sensitive fields when privacy_settings is NULL
    -- This will be enforced at the application level
    false  -- Changed from true to false for security
  )
);

-- Add trigger to set default privacy settings for new profiles
CREATE OR REPLACE FUNCTION public.set_default_privacy_settings()
RETURNS TRIGGER AS $$
BEGIN
  -- Set secure default privacy settings if none provided
  IF NEW.privacy_settings IS NULL THEN
    NEW.privacy_settings = jsonb_build_object(
      'bio', 'private',
      'contact', 'private', 
      'interests', 'private'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new profile insertions
DROP TRIGGER IF EXISTS set_profile_privacy_defaults ON public.profiles;
CREATE TRIGGER set_profile_privacy_defaults
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_default_privacy_settings();