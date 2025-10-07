-- Drop existing policy if exists and recreate
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Receivers can mark messages as read" ON public.direct_messages;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

-- Allow receivers to mark direct messages as read safely
CREATE POLICY "Receivers can mark messages as read"
ON public.direct_messages
FOR UPDATE
USING (auth.uid() = receiver_id)
WITH CHECK (auth.uid() = receiver_id);

-- Guard trigger to ensure only read_at can be changed by the receiver
CREATE OR REPLACE FUNCTION public.guard_direct_messages_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If the updater is the receiver, restrict the columns that can change
  IF auth.uid() = NEW.receiver_id THEN
    -- Only allow changing read_at (and keep everything else identical)
    IF (NEW.sender_id IS DISTINCT FROM OLD.sender_id)
       OR (NEW.receiver_id IS DISTINCT FROM OLD.receiver_id)
       OR (NEW.content IS DISTINCT FROM OLD.content)
       OR (NEW.file_url IS DISTINCT FROM OLD.file_url)
       OR (NEW.type IS DISTINCT FROM OLD.type)
       OR (NEW.is_group IS DISTINCT FROM OLD.is_group)
       OR (NEW.group_name IS DISTINCT FROM OLD.group_name)
       OR (NEW.group_image_url IS DISTINCT FROM OLD.group_image_url)
       OR (NEW.last_message IS DISTINCT FROM OLD.last_message)
       OR (NEW.last_message_time IS DISTINCT FROM OLD.last_message_time)
       OR (NEW.profile_data IS DISTINCT FROM OLD.profile_data)
       OR (NEW.is_temporary IS DISTINCT FROM OLD.is_temporary)
       OR (NEW.delivery_status IS DISTINCT FROM OLD.delivery_status)
    THEN
      RAISE EXCEPTION 'Only read_at can be updated by the message receiver';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_direct_messages_update ON public.direct_messages;
CREATE TRIGGER guard_direct_messages_update
BEFORE UPDATE ON public.direct_messages
FOR EACH ROW
EXECUTE FUNCTION public.guard_direct_messages_update();