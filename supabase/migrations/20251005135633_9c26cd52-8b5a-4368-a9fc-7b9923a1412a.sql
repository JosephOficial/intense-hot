-- Fix message insert failure caused by trigger function referencing sender_id on messages table
-- Update validation function to support both direct_messages (sender_id/receiver_id)
-- and room/group messages (user_id)
CREATE OR REPLACE FUNCTION public.check_sender_exists()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- For room messages and group messages, validate NEW.user_id
  IF TG_TABLE_NAME IN ('messages', 'group_messages') THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles WHERE user_id = NEW.user_id
    ) THEN
      RAISE EXCEPTION 'Sender profile does not exist';
    END IF;
  ELSE
    -- Default branch for direct_messages (legacy behavior)
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles WHERE user_id = NEW.sender_id
    ) THEN
      RAISE EXCEPTION 'Sender profile does not exist';
    END IF;

    IF TG_TABLE_NAME = 'direct_messages' AND NOT EXISTS (
      SELECT 1 FROM public.profiles WHERE user_id = NEW.receiver_id
    ) THEN
      RAISE EXCEPTION 'Receiver profile does not exist';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Ensure group lifecycle triggers exist and are up-to-date
-- 1) Add creator as admin on group creation
DROP TRIGGER IF EXISTS t_user_groups_handle_creation ON public.user_groups;
CREATE TRIGGER t_user_groups_handle_creation
  AFTER INSERT ON public.user_groups
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_group_creation();

-- 2) Keep member_count in sync on add/remove
DROP TRIGGER IF EXISTS t_group_members_member_count_aid ON public.group_members;
CREATE TRIGGER t_group_members_member_count_aid
  AFTER INSERT OR DELETE ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_group_member_count();

-- 3) Enforce max 10 members per group before insert
DROP TRIGGER IF EXISTS t_group_members_check_limit ON public.group_members;
CREATE TRIGGER t_group_members_check_limit
  BEFORE INSERT ON public.group_members
  FOR EACH ROW
  EXECUTE FUNCTION public.check_group_member_limit();