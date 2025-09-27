-- Remove the problematic view and functions
DROP VIEW IF EXISTS public.user_counts;
DROP FUNCTION IF EXISTS public.get_user_counts();

-- Create a safer function that doesn't expose auth.users directly
-- This function will count from profiles table and track online users properly
CREATE OR REPLACE FUNCTION public.get_app_user_counts()
RETURNS TABLE(total_users bigint, online_users bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM profiles)::bigint as total_users,
    (SELECT COUNT(*) FROM profiles WHERE availability_status = 'online')::bigint as online_users;
END;
$$;

-- Create trigger to automatically set user as online when they login
CREATE OR REPLACE FUNCTION public.handle_user_login()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Set user as online when they have profile
  UPDATE profiles 
  SET 
    availability_status = 'online',
    updated_at = now()
  WHERE user_id = NEW.id;
  
  RETURN NEW;
END;
$$;

-- Create function to set user offline (will be called on logout)
CREATE OR REPLACE FUNCTION public.set_user_offline()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles 
  SET 
    availability_status = 'offline',
    updated_at = now()
  WHERE user_id = auth.uid();
END;
$$;