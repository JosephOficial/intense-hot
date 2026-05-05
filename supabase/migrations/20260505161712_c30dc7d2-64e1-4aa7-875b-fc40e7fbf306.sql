-- Allow viewing messages: own messages OR messages in accessible rooms (existing) OR messages in fixed app rooms (non-UUID room_id like "1","2"...)
DROP POLICY IF EXISTS "Users can view messages in accessible rooms" ON public.messages;

CREATE POLICY "Users can view messages"
ON public.messages FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR room_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  OR EXISTS (
    SELECT 1 FROM public.user_rooms ur
    WHERE ur.id::text = messages.room_id
      AND (ur.room_type = 'public' OR ur.creator_id = auth.uid() OR public.is_room_member(ur.id, auth.uid()))
  )
);