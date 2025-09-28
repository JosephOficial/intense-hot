-- Fix security vulnerability: Restrict posts table access to authenticated users only
-- Currently anyone can read all posts without authentication, which is a security risk

-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON public.posts;

-- Create a new policy that requires authentication to view posts
CREATE POLICY "Authenticated users can view posts" ON public.posts
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Optional: Add a more restrictive policy if needed (users can only see their own posts)
-- Uncomment the following lines if you want users to only see their own posts:
-- DROP POLICY IF EXISTS "Authenticated users can view posts" ON public.posts;
-- CREATE POLICY "Users can view their own posts" ON public.posts
-- FOR SELECT 
-- USING (auth.uid() = user_id);