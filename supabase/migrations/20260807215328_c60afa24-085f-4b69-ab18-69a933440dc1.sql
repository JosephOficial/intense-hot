-- 1. Biometric templates: drop plaintext columns (unused by the app)
DROP POLICY IF EXISTS "Users can insert their biometric settings" ON public.user_biometric_settings;
DROP POLICY IF EXISTS "Users can update their biometric settings" ON public.user_biometric_settings;
ALTER TABLE public.user_biometric_settings DROP COLUMN IF EXISTS fingerprint_data;
ALTER TABLE public.user_biometric_settings DROP COLUMN IF EXISTS face_data;
CREATE POLICY "Users can insert their biometric settings"
ON public.user_biometric_settings FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their biometric settings"
ON public.user_biometric_settings FOR UPDATE TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2. messages: private (uuid) rooms require membership; only numeric default rooms are public
DROP POLICY IF EXISTS "Users can view messages" ON public.messages;
CREATE POLICY "Users can view messages"
ON public.messages FOR SELECT TO authenticated
USING (
  auth.uid() = user_id
  OR room_id ~ '^[0-9]+$'
  OR EXISTS (
    SELECT 1 FROM public.user_rooms ur
    WHERE ur.id::text = messages.room_id
      AND (ur.room_type = 'public' OR ur.creator_id = auth.uid() OR public.is_room_member(ur.id, auth.uid()))
  )
);

-- 3. room_visitors: presence only for signed-in users
DROP POLICY IF EXISTS "Anyone can read room visitors" ON public.room_visitors;
CREATE POLICY "Authenticated users can read room visitors"
ON public.room_visitors FOR SELECT TO authenticated
USING (true);
REVOKE SELECT ON public.room_visitors FROM anon;

-- 4. creator-content uploads restricted to admins
DROP POLICY IF EXISTS "Users can upload their own creator content" ON storage.objects;
CREATE POLICY "Admins can upload creator content"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'creator-content'
  AND (auth.uid())::text = (storage.foldername(name))[1]
  AND public.is_admin(auth.uid())
);

-- 5. Remove blanket admin read of private PII
DROP POLICY IF EXISTS "Admins can view all private data" ON public.profiles_private;

-- 6. Lock down direct execution of SECURITY DEFINER functions
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prokind = 'f'
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', r.sig);
  END LOOP;
END $$;

GRANT EXECUTE ON FUNCTION public.create_user_group(text, text, text, boolean, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_app_user_counts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_user_offline() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_user_online_status(text) TO authenticated;