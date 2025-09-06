-- Create user_groups table (WhatsApp-like groups)
CREATE TABLE IF NOT EXISTS public.user_groups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_private BOOLEAN NOT NULL DEFAULT false,
  max_members INTEGER NOT NULL DEFAULT 20,
  member_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create group_members table
CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.user_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Create group_join_requests table for private groups
CREATE TABLE IF NOT EXISTS public.group_join_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.user_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id)
);

-- Create group_messages table
CREATE TABLE IF NOT EXISTS public.group_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.user_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'audio')),
  file_url TEXT,
  reply_to UUID REFERENCES public.group_messages(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  profile_data JSONB
);

-- Create group_notifications table
CREATE TABLE IF NOT EXISTS public.group_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.user_groups(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  request_id UUID REFERENCES public.group_join_requests(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('join_request', 'member_added', 'member_removed')),
  message TEXT NOT NULL,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.user_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_notifications ENABLE ROW LEVEL SECURITY;

-- Security definer functions to avoid RLS recursion
CREATE OR REPLACE FUNCTION public.is_group_member(group_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_id = group_uuid AND user_id = user_uuid
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_group_admin(group_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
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

CREATE OR REPLACE FUNCTION public.can_access_group(group_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Check if group is public or user is creator/member
  RETURN EXISTS (
    SELECT 1 FROM public.user_groups 
    WHERE id = group_uuid AND (is_private = false OR creator_id = user_uuid)
  ) OR is_group_member(group_uuid, user_uuid);
END;
$$;

-- RLS Policies for user_groups
CREATE POLICY "Users can view accessible groups"
ON public.user_groups FOR SELECT
USING (can_access_group(id, auth.uid()));

CREATE POLICY "Users can create groups with limit"
ON public.user_groups FOR INSERT
WITH CHECK (
  auth.uid() = creator_id AND
  (SELECT COUNT(*) FROM public.user_groups WHERE creator_id = auth.uid()) < 1
);

CREATE POLICY "Group creators can update their groups"
ON public.user_groups FOR UPDATE
USING (creator_id = auth.uid())
WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Group creators can delete their groups"
ON public.user_groups FOR DELETE
USING (creator_id = auth.uid());

-- RLS Policies for group_members
CREATE POLICY "Users can view group members if they have access"
ON public.group_members FOR SELECT
USING (can_access_group(group_id, auth.uid()));

CREATE POLICY "Admins can add members to groups"
ON public.group_members FOR INSERT
WITH CHECK (is_group_admin(group_id, auth.uid()));

CREATE POLICY "Admins can remove members and users can leave"
ON public.group_members FOR DELETE
USING (user_id = auth.uid() OR is_group_admin(group_id, auth.uid()));

-- RLS Policies for group_join_requests
CREATE POLICY "Users can create requests for private groups"
ON public.group_join_requests FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (SELECT 1 FROM public.user_groups WHERE id = group_id AND is_private = true) AND
  NOT is_group_member(group_id, auth.uid())
);

CREATE POLICY "Users can view their requests and admins can view group requests"
ON public.group_join_requests FOR SELECT
USING (
  user_id = auth.uid() OR 
  is_group_admin(group_id, auth.uid())
);

CREATE POLICY "Admins can update requests"
ON public.group_join_requests FOR UPDATE
USING (is_group_admin(group_id, auth.uid()))
WITH CHECK (is_group_admin(group_id, auth.uid()));

-- RLS Policies for group_messages
CREATE POLICY "Users can view messages in accessible groups"
ON public.group_messages FOR SELECT
USING (can_access_group(group_id, auth.uid()));

CREATE POLICY "Group members can send messages"
ON public.group_messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  is_group_member(group_id, auth.uid())
);

CREATE POLICY "Users can update their own messages"
ON public.group_messages FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own messages"
ON public.group_messages FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for group_notifications
CREATE POLICY "Admins can view their group notifications"
ON public.group_notifications FOR SELECT
USING (admin_id = auth.uid());

CREATE POLICY "System can create notifications"
ON public.group_notifications FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can update their notifications"
ON public.group_notifications FOR UPDATE
USING (admin_id = auth.uid())
WITH CHECK (admin_id = auth.uid());

-- Triggers
CREATE OR REPLACE FUNCTION public.handle_group_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Add creator as admin of the group
  INSERT INTO public.group_members (group_id, user_id, role)
  VALUES (NEW.id, NEW.creator_id, 'admin');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_group_created
  AFTER INSERT ON public.user_groups
  FOR EACH ROW EXECUTE FUNCTION public.handle_group_creation();

CREATE OR REPLACE FUNCTION public.update_group_member_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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

CREATE TRIGGER on_group_join_request
  AFTER INSERT ON public.group_join_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_group_join_request();

-- Add biometric authentication table
CREATE TABLE IF NOT EXISTS public.user_biometric_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  biometric_enabled BOOLEAN NOT NULL DEFAULT false,
  fingerprint_data TEXT, -- Encrypted fingerprint template
  face_data TEXT,        -- Encrypted face template  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.user_biometric_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their biometric settings"
ON public.user_biometric_settings FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Update triggers for updated_at
CREATE TRIGGER update_user_groups_updated_at
  BEFORE UPDATE ON public.user_groups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_group_join_requests_updated_at
  BEFORE UPDATE ON public.group_join_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_biometric_settings_updated_at
  BEFORE UPDATE ON public.user_biometric_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();