-- Security Fix Phase 2: Address Security Linter Warnings

-- 1. Update extensions to recommended versions
UPDATE pg_extension SET extversion = '1.3' WHERE extname = 'uuid-ossp';
UPDATE pg_extension SET extversion = '1.1' WHERE extname = 'pgcrypto';

-- 2. Configure auth settings for better security
-- Note: Some settings might need to be configured via Supabase dashboard
-- These are the SQL equivalents where possible

-- Enable stronger password requirements (this will need dashboard configuration)
-- For now, we'll document what needs to be done in the dashboard

-- Create a function to validate stronger passwords
CREATE OR REPLACE FUNCTION public.validate_password_strength(password TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check password length (minimum 8 characters)
  IF LENGTH(password) < 8 THEN
    RETURN FALSE;
  END IF;
  
  -- Check for at least one uppercase letter
  IF password !~ '[A-Z]' THEN
    RETURN FALSE;
  END IF;
  
  -- Check for at least one lowercase letter  
  IF password !~ '[a-z]' THEN
    RETURN FALSE;
  END IF;
  
  -- Check for at least one number
  IF password !~ '[0-9]' THEN
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$$;

-- Add trigger to validate passwords on user creation/update
-- Note: This requires access to the auth schema which may not be possible
-- The actual password policy should be configured in Supabase dashboard

-- 3. Add rate limiting tracking table
CREATE TABLE IF NOT EXISTS public.rate_limit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  ip_address INET NOT NULL,
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 1,
  window_start TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on rate limiting
ALTER TABLE public.rate_limit_log ENABLE ROW LEVEL SECURITY;

-- Policy for rate limiting (system use only)
CREATE POLICY "System manages rate limiting" 
ON public.rate_limit_log 
FOR ALL 
USING (false)
WITH CHECK (false);

-- Function to check rate limits
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_endpoint TEXT,
  p_ip_address INET,
  p_limit INTEGER DEFAULT 100,
  p_window_minutes INTEGER DEFAULT 60
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_count INTEGER;
BEGIN
  -- Count requests in the current window
  SELECT COUNT(*) INTO request_count
  FROM rate_limit_log
  WHERE endpoint = p_endpoint
    AND ip_address = p_ip_address
    AND window_start > NOW() - (p_window_minutes || ' minutes')::INTERVAL;
  
  -- Return false if limit exceeded
  IF request_count >= p_limit THEN
    RETURN FALSE;
  END IF;
  
  -- Log this request
  INSERT INTO rate_limit_log (endpoint, ip_address, user_id)
  VALUES (p_endpoint, p_ip_address, auth.uid());
  
  RETURN TRUE;
END;
$$;

-- 4. Add input sanitization function
CREATE OR REPLACE FUNCTION public.sanitize_input(input_text TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Remove potentially dangerous characters and scripts
  RETURN REGEXP_REPLACE(
    REGEXP_REPLACE(
      REGEXP_REPLACE(input_text, '<[^>]*>', '', 'g'), -- Remove HTML tags
      '[<>''";]', '', 'g'  -- Remove dangerous characters
    ),
    '\s+', ' ', 'g'  -- Normalize whitespace
  );
END;
$$;

-- 5. Add session security tracking
CREATE TABLE IF NOT EXISTS public.user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_token_hash TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- Enable RLS
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

-- Users can only see their own sessions
CREATE POLICY "Users can view their own sessions" 
ON public.user_sessions 
FOR SELECT 
USING (auth.uid() = user_id);

-- Function to log user sessions
CREATE OR REPLACE FUNCTION public.log_user_session(
  p_session_token_hash TEXT,
  p_ip_address INET,
  p_user_agent TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  session_id UUID;
BEGIN
  INSERT INTO user_sessions (
    user_id, 
    session_token_hash, 
    ip_address, 
    user_agent
  ) VALUES (
    auth.uid(),
    p_session_token_hash,
    p_ip_address,
    p_user_agent
  ) RETURNING id INTO session_id;
  
  RETURN session_id;
END;
$$;