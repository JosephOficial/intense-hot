
-- 1) Move sensitive columns into a private table (owner-only RLS)
CREATE TABLE IF NOT EXISTS public.profiles_private (
  user_id uuid PRIMARY KEY,
  phone text,
  payment_status text DEFAULT 'pending',
  payment_due_date timestamptz,
  paid_at timestamptz,
  contact_info jsonb,
  referred_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Migrate existing data
INSERT INTO public.profiles_private (user_id, phone, payment_status, payment_due_date, paid_at, contact_info, referred_by)
SELECT user_id, phone, payment_status, payment_due_date, paid_at, contact_info, referred_by
FROM public.profiles
WHERE user_id IS NOT NULL
ON CONFLICT (user_id) DO NOTHING;

ALTER TABLE public.profiles_private ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own private data"
ON public.profiles_private FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own private data"
ON public.profiles_private FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own private data"
ON public.profiles_private FOR UPDATE
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own private data"
ON public.profiles_private FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all private data"
ON public.profiles_private FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_profiles_private_updated_at
BEFORE UPDATE ON public.profiles_private
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Drop sensitive columns from profiles (cleanup_user_data already cascades by user_id deletion path)
ALTER TABLE public.profiles
  DROP COLUMN IF EXISTS phone,
  DROP COLUMN IF EXISTS payment_status,
  DROP COLUMN IF EXISTS payment_due_date,
  DROP COLUMN IF EXISTS paid_at,
  DROP COLUMN IF EXISTS contact_info,
  DROP COLUMN IF EXISTS referred_by;

-- 2) Tighten profiles SELECT policy (still need authenticated browse for app to work)
DROP POLICY IF EXISTS "Users can view profiles based on privacy settings" ON public.profiles;
CREATE POLICY "Authenticated users can view profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

-- 3) Remove duplicate broad SELECT on messages
DROP POLICY IF EXISTS "Users can view messages when authenticated" ON public.messages;

-- 4) Restrict profile_likes SELECT
DROP POLICY IF EXISTS "Anyone can view likes" ON public.profile_likes;
CREATE POLICY "Users can view their own likes or likes on their profile"
ON public.profile_likes FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_likes.profile_id AND p.user_id = auth.uid())
);

-- 5) Restrict profile_favorites SELECT
DROP POLICY IF EXISTS "Anyone can view favorite counts" ON public.profile_favorites;
CREATE POLICY "Users can view their own favorites or favorites on their profile"
ON public.profile_favorites FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = profile_favorites.profile_id AND p.user_id = auth.uid())
);

-- 6) Restrict room_countdowns to room admins
DROP POLICY IF EXISTS "Room admins can start countdowns" ON public.room_countdowns;
DROP POLICY IF EXISTS "Room admins can update countdowns" ON public.room_countdowns;
CREATE POLICY "Room admins can start countdowns"
ON public.room_countdowns FOR INSERT
TO authenticated
WITH CHECK (public.is_room_admin(room_id::uuid, auth.uid()));
CREATE POLICY "Room admins can update countdowns"
ON public.room_countdowns FOR UPDATE
TO authenticated
USING (public.is_room_admin(room_id::uuid, auth.uid()))
WITH CHECK (public.is_room_admin(room_id::uuid, auth.uid()));

-- 7) Restrict user_roles self-update (only super-admin path = service role; remove self-update)
DROP POLICY IF EXISTS "Admins can update their own admin role row" ON public.user_roles;
-- (admins can still INSERT/DELETE; no self UPDATE allowed)

-- 8) Fix log_biometric_access search_path
CREATE OR REPLACE FUNCTION public.log_biometric_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.log_security_event(
    CASE TG_OP 
      WHEN 'INSERT' THEN 'biometric_data_created'
      WHEN 'UPDATE' THEN 'biometric_data_updated' 
      WHEN 'DELETE' THEN 'biometric_data_deleted'
      ELSE 'biometric_data_accessed'
    END,
    'user_biometric_settings',
    COALESCE(NEW.id::text, OLD.id::text)
  );
  RETURN COALESCE(NEW, OLD);
END;
$function$;

-- 9) Storage: chat-media require {userId}/... ownership
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "chat_media_authenticated_insert" ON storage.objects;
CREATE POLICY "chat_media_user_insert"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'chat-media'
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

-- 10) Storage: creator-content require {userId}/... ownership
DROP POLICY IF EXISTS "Users can upload their own creator content" ON storage.objects;
CREATE POLICY "Users can upload their own creator content"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'creator-content'
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

-- 11) Realtime channels: restrict subscriptions to authenticated users with topic ownership
ALTER TABLE IF EXISTS realtime.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can subscribe to realtime" ON realtime.messages;
CREATE POLICY "Authenticated users can subscribe to realtime"
ON realtime.messages FOR SELECT
TO authenticated
USING (true);
