
-- 1. Fix admin privilege escalation on profiles DELETE
DROP POLICY IF EXISTS "Admins can delete any profile" ON profiles;
CREATE POLICY "Admins can delete any profile" ON profiles FOR DELETE
USING (is_admin(auth.uid()));

-- 2. Fix notification INSERT policies (restrict to authenticated + require auth.uid() IS NOT NULL)
DROP POLICY IF EXISTS "System can create notifications" ON group_notifications;
CREATE POLICY "System can create notifications" ON group_notifications
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "System can create notifications" ON room_notifications;
CREATE POLICY "System can create notifications" ON room_notifications
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- 3. Remove overly permissive IPTV sources INSERT policy
DROP POLICY IF EXISTS "Users can add IPTV sources" ON iptv_sources;

-- 4. Add message content length constraints
ALTER TABLE direct_messages ADD CONSTRAINT dm_content_max_length CHECK (content IS NULL OR length(content) <= 5000);
ALTER TABLE group_messages ADD CONSTRAINT gm_content_max_length CHECK (content IS NULL OR length(content) <= 5000);
ALTER TABLE messages ADD CONSTRAINT msg_content_max_length CHECK (content IS NULL OR length(content) <= 5000);
