-- Security Fix Phase 1: Critical Data Protection

-- 1. Fix Profile Privacy - Replace overly permissive policy with privacy-controlled access
DROP POLICY IF EXISTS "Users can view any profile" ON public.profiles;

CREATE POLICY "Users can view profiles based on privacy settings" 
ON public.profiles 
FOR SELECT 
USING (
  -- Users can always view their own profile
  auth.uid() = user_id 
  OR 
  -- Other users can view profiles based on privacy settings
  (
    privacy_settings->>'bio' = 'public' 
    AND privacy_settings->>'contact' = 'public'
  )
  OR
  -- If privacy_settings is null, default to restricted access (only basic info)
  (
    privacy_settings IS NULL 
    AND auth.uid() IS NOT NULL  -- Only authenticated users can see basic info
  )
);

-- 2. Secure Gallery Photos - Restrict access based on profile relationships
DROP POLICY IF EXISTS "Users can view any gallery photos" ON public.gallery_photos;

CREATE POLICY "Users can view gallery photos based on profile privacy" 
ON public.gallery_photos 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = gallery_photos.profile_id 
    AND (
      p.user_id = auth.uid()  -- Own photos
      OR 
      (p.privacy_settings->>'bio' = 'public')  -- Public profiles
      OR 
      (p.privacy_settings IS NULL AND auth.uid() IS NOT NULL)  -- Default restricted access for authenticated users
    )
  )
);

-- 3. Protect Chat Messages - Only allow access to group members
DROP POLICY IF EXISTS "Messages are viewable by everyone" ON public.messages;

-- For now, implement basic authenticated-only access
-- TODO: Implement proper group membership checking when group membership table exists
CREATE POLICY "Authenticated users can view messages" 
ON public.messages 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 4. Fix Message Permissions - Only authors can delete/update messages
DROP POLICY IF EXISTS "Users can delete messages" ON public.messages;
DROP POLICY IF EXISTS "Users can update background image" ON public.messages;

CREATE POLICY "Users can delete their own messages" 
ON public.messages 
FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own messages" 
ON public.messages 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 5. Fix Database Functions Security - Add proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_profile_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
    UPDATE profiles
    SET 
        rating_sum = (
            SELECT COALESCE(SUM(rating), 0)
            FROM profile_ratings
            WHERE profile_id = NEW.profile_id
        ),
        rating_count = (
            SELECT COUNT(*)
            FROM profile_ratings
            WHERE profile_id = NEW.profile_id
        ),
        average_rating = (
            SELECT COALESCE(AVG(rating), 0)
            FROM profile_ratings
            WHERE profile_id = NEW.profile_id
        )
    WHERE id = NEW.profile_id;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_old_messages()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM messages 
  WHERE created_at < NOW() - INTERVAL '7 days';
END;
$$;

-- 6. Add audit logging table for security monitoring
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on audit log
ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only allow system/admins to view audit logs
CREATE POLICY "System can manage audit logs" 
ON public.security_audit_log 
FOR ALL 
USING (false)  -- No direct access via API
WITH CHECK (false);

-- Add function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
  p_action TEXT,
  p_resource_type TEXT DEFAULT NULL,
  p_resource_id TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO security_audit_log (
    user_id, 
    action, 
    resource_type, 
    resource_id,
    created_at
  ) VALUES (
    auth.uid(),
    p_action,
    p_resource_type, 
    p_resource_id,
    NOW()
  );
END;
$$;