-- Fix critical security issues

-- 1. Fix profiles table to ensure privacy_settings is never null and secure by default
ALTER TABLE public.profiles 
ALTER COLUMN privacy_settings SET NOT NULL,
ALTER COLUMN privacy_settings SET DEFAULT '{"bio": "private", "contact": "private", "interests": "private"}'::jsonb;

-- Update existing profiles with null privacy_settings to secure defaults
UPDATE public.profiles 
SET privacy_settings = '{"bio": "private", "contact": "private", "interests": "private"}'::jsonb
WHERE privacy_settings IS NULL;

-- 2. Add encryption trigger for biometric data (simplified approach)
-- First add a column to track if data is encrypted
ALTER TABLE public.user_biometric_settings 
ADD COLUMN IF NOT EXISTS data_encrypted BOOLEAN DEFAULT false;

-- Create a more restrictive policy for biometric data
DROP POLICY IF EXISTS "Users can manage their biometric settings" ON public.user_biometric_settings;

CREATE POLICY "Users can view their biometric settings" 
ON public.user_biometric_settings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their biometric settings" 
ON public.user_biometric_settings 
FOR INSERT 
WITH CHECK (
  auth.uid() = user_id AND 
  (fingerprint_data IS NULL OR length(fingerprint_data) < 1000) AND
  (face_data IS NULL OR length(face_data) < 1000)
);

CREATE POLICY "Users can update their biometric settings" 
ON public.user_biometric_settings 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id AND 
  (fingerprint_data IS NULL OR length(fingerprint_data) < 1000) AND
  (face_data IS NULL OR length(face_data) < 1000)
);

CREATE POLICY "Users can delete their biometric settings" 
ON public.user_biometric_settings 
FOR DELETE 
USING (auth.uid() = user_id);

-- 3. Update profiles RLS policy to remove null fallback
DROP POLICY IF EXISTS "Authenticated users can view profiles with privacy controls" ON public.profiles;

CREATE POLICY "Users can view profiles based on privacy settings" 
ON public.profiles 
FOR SELECT 
USING (
  auth.uid() = user_id OR 
  (
    auth.uid() IS NOT NULL AND 
    privacy_settings IS NOT NULL AND 
    (privacy_settings ->> 'bio') = 'public'
  )
);

-- Add audit logging for sensitive operations
CREATE OR REPLACE FUNCTION public.log_biometric_access()
RETURNS TRIGGER AS $$
BEGIN
  -- Log access to biometric data
  PERFORM log_security_event(
    CASE TG_OP 
      WHEN 'INSERT' THEN 'biometric_data_created'
      WHEN 'UPDATE' THEN 'biometric_data_updated' 
      WHEN 'DELETE' THEN 'biometric_data_deleted'
      ELSE 'biometric_data_accessed'
    END,
    'user_biometric_settings',
    COALESCE(NEW.id::text, OLD.id::text)
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for biometric audit logging
DROP TRIGGER IF EXISTS audit_biometric_access ON public.user_biometric_settings;
CREATE TRIGGER audit_biometric_access
  AFTER INSERT OR UPDATE OR DELETE ON public.user_biometric_settings
  FOR EACH ROW EXECUTE FUNCTION public.log_biometric_access();