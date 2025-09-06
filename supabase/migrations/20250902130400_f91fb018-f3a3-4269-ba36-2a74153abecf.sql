-- Phase 1: Fix Infinite Recursion in RLS Policies (URGENT)
-- Create security definer functions to safely check room membership without recursion

-- Function to check if user is room member
CREATE OR REPLACE FUNCTION public.is_room_member(room_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_uuid AND user_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

-- Function to check if user is room admin
CREATE OR REPLACE FUNCTION public.is_room_admin(room_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_uuid AND user_id = user_uuid AND role = 'admin'
  ) OR EXISTS (
    SELECT 1 FROM public.user_rooms
    WHERE id = room_uuid AND creator_id = user_uuid
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public;

-- Drop existing problematic policies on room_members
DROP POLICY IF EXISTS "Users can view room members if they are members" ON public.room_members;
DROP POLICY IF EXISTS "Users can be added to rooms by admins" ON public.room_members;
DROP POLICY IF EXISTS "Admins can remove members and users can leave" ON public.room_members;

-- Create new non-recursive policies for room_members
CREATE POLICY "Users can view room members if they are members v2" 
ON public.room_members 
FOR SELECT 
USING (
  public.is_room_member(room_id, auth.uid()) OR 
  public.is_room_admin(room_id, auth.uid())
);

CREATE POLICY "Admins can add members to rooms v2" 
ON public.room_members 
FOR INSERT 
WITH CHECK (
  public.is_room_admin(room_id, auth.uid())
);

CREATE POLICY "Admins can remove members and users can leave v2" 
ON public.room_members 
FOR DELETE 
USING (
  user_id = auth.uid() OR 
  public.is_room_admin(room_id, auth.uid())
);