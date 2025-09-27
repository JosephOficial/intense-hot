-- Create a view to count total registered users from auth.users
CREATE OR REPLACE VIEW public.user_counts AS
SELECT 
  (SELECT COUNT(*) FROM auth.users) as total_users,
  (SELECT COUNT(*) FROM profiles WHERE availability_status = 'online') as online_users;

-- Create a function to update user online status
CREATE OR REPLACE FUNCTION public.update_user_online_status(status text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE profiles 
  SET 
    availability_status = status,
    updated_at = now()
  WHERE user_id = auth.uid();
END;
$$;

-- Create a function to get user counts
CREATE OR REPLACE FUNCTION public.get_user_counts()
RETURNS TABLE(total_users bigint, online_users bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM auth.users)::bigint as total_users,
    (SELECT COUNT(*) FROM profiles WHERE availability_status = 'online')::bigint as online_users;
END;
$$;