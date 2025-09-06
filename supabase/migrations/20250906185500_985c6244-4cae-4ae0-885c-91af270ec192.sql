-- Create user groups system

-- Create user_groups table
CREATE TABLE IF NOT EXISTS public.user_groups (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  image_url text,
  is_private boolean NOT NULL DEFAULT false,
  member_count integer NOT NULL DEFAULT 1,
  max_members integer NOT NULL DEFAULT 20,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create group_members table
CREATE TABLE IF NOT EXISTS public.group_members (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'member',
  joined_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create group_join_requests table
CREATE TABLE IF NOT EXISTS public.group_join_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid NOT NULL,
  user_id uuid NOT NULL,
  message text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create group_messages table
CREATE TABLE IF NOT EXISTS public.group_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid NOT NULL,
  user_id uuid NOT NULL,
  content text,
  message_type text NOT NULL DEFAULT 'text',
  file_url text,
  reply_to uuid,
  profile_data jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create group_notifications table
CREATE TABLE IF NOT EXISTS public.group_notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid NOT NULL,
  admin_id uuid NOT NULL,
  request_id uuid,
  type text NOT NULL,
  message text NOT NULL,
  read_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add biometric authentication table
CREATE TABLE IF NOT EXISTS public.user_biometric_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  biometric_enabled boolean NOT NULL DEFAULT false,
  fingerprint_data text,
  face_data text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.user_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_biometric_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_groups
CREATE POLICY "Users can create groups with limit" ON public.user_groups
  FOR INSERT WITH CHECK (
    auth.uid() = creator_id AND 
    (SELECT count(*) FROM public.user_groups WHERE creator_id = auth.uid()) < 1
  );

CREATE POLICY "Users can view accessible groups" ON public.user_groups
  FOR SELECT USING (
    can_access_group(id, auth.uid())
  );

CREATE POLICY "Group creators can update their groups" ON public.user_groups
  FOR UPDATE USING (creator_id = auth.uid())
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Group creators can delete their groups" ON public.user_groups
  FOR DELETE USING (creator_id = auth.uid());

-- RLS Policies for group_members  
CREATE POLICY "Users can view group members if they have access" ON public.group_members
  FOR SELECT USING (can_access_group(group_id, auth.uid()));

CREATE POLICY "Admins can add members to groups" ON public.group_members
  FOR INSERT WITH CHECK (is_group_admin(group_id, auth.uid()));

CREATE POLICY "Admins can remove members and users can leave" ON public.group_members
  FOR DELETE USING (
    user_id = auth.uid() OR is_group_admin(group_id, auth.uid())
  );

-- RLS Policies for group_join_requests
CREATE POLICY "Users can create requests for private groups" ON public.group_join_requests
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.user_groups WHERE id = group_id AND is_private = true) AND
    NOT is_group_member(group_id, auth.uid())
  );

CREATE POLICY "Users can view their requests and admins can view group requests" ON public.group_join_requests
  FOR SELECT USING (
    user_id = auth.uid() OR is_group_admin(group_id, auth.uid())
  );

CREATE POLICY "Admins can update requests" ON public.group_join_requests
  FOR UPDATE USING (is_group_admin(group_id, auth.uid()))
  WITH CHECK (is_group_admin(group_id, auth.uid()));

-- RLS Policies for group_messages
CREATE POLICY "Users can view messages in accessible groups" ON public.group_messages
  FOR SELECT USING (can_access_group(group_id, auth.uid()));

CREATE POLICY "Group members can send messages" ON public.group_messages
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND is_group_member(group_id, auth.uid())
  );

CREATE POLICY "Users can update their own messages" ON public.group_messages
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own messages" ON public.group_messages
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for group_notifications
CREATE POLICY "Admins can view their group notifications" ON public.group_notifications
  FOR SELECT USING (admin_id = auth.uid());

CREATE POLICY "System can create notifications" ON public.group_notifications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can update their notifications" ON public.group_notifications
  FOR UPDATE USING (admin_id = auth.uid())
  WITH CHECK (admin_id = auth.uid());

-- RLS Policies for user_biometric_settings
CREATE POLICY "Users can manage their biometric settings" ON public.user_biometric_settings
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Functions for group access control
CREATE OR REPLACE FUNCTION public.is_group_member(group_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_id = group_uuid AND user_id = user_uuid
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_group_admin(group_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_id = group_uuid AND user_id = user_uuid AND role = 'admin'
  ) OR EXISTS (
    SELECT 1 FROM public.user_groups
    WHERE id = group_uuid AND creator_id = user_uuid
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.can_access_group(group_uuid uuid, user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if group is public or user is creator/member
  RETURN EXISTS (
    SELECT 1 FROM public.user_groups 
    WHERE id = group_uuid AND (is_private = false OR creator_id = user_uuid)
  ) OR is_group_member(group_uuid, user_uuid);
END;
$$;

-- Triggers for group management
CREATE OR REPLACE FUNCTION public.handle_group_creation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Add creator as admin of the group
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (NEW.id, NEW.creator_id, 'admin');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER handle_group_creation_trigger
  AFTER INSERT ON public.user_groups
  FOR EACH ROW EXECUTE FUNCTION public.handle_group_creation();

CREATE OR REPLACE FUNCTION public.update_group_member_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.user_groups 
    SET member_count = member_count + 1
    WHERE id = NEW.group_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.user_groups 
    SET member_count = member_count - 1
    WHERE id = OLD.group_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER update_group_member_count_trigger
  AFTER INSERT OR DELETE ON public.group_members
  FOR EACH ROW EXECUTE FUNCTION public.update_group_member_count();

CREATE OR REPLACE FUNCTION public.handle_group_join_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Notify group admin
    INSERT INTO public.group_notifications (group_id, admin_id, request_id, type, message)
    SELECT 
      NEW.group_id,
      ug.creator_id,
      NEW.id,
      'join_request',
      'Novo pedido para entrar no grupo'
    FROM public.user_groups ug
    WHERE ug.id = NEW.group_id;
    
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER handle_group_join_request_trigger
  AFTER INSERT ON public.group_join_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_group_join_request();

-- Updated timestamp triggers
CREATE TRIGGER update_user_groups_updated_at
  BEFORE UPDATE ON public.user_groups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_group_join_requests_updated_at
  BEFORE UPDATE ON public.group_join_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_biometric_settings_updated_at
  BEFORE UPDATE ON public.user_biometric_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();