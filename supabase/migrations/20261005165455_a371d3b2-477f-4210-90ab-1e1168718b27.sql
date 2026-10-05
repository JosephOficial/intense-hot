CREATE TABLE public.streamer_permissions (
  user_id uuid PRIMARY KEY,
  can_publish boolean NOT NULL DEFAULT true,
  granted_by uuid,
  granted_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.streamer_permissions TO authenticated;
GRANT ALL ON public.streamer_permissions TO service_role;
ALTER TABLE public.streamer_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own or admin read perms" ON public.streamer_permissions FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "admin manage perms" ON public.streamer_permissions FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.can_publish_streamer(_uid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_admin(_uid) OR EXISTS (SELECT 1 FROM streamer_permissions WHERE user_id = _uid AND can_publish);
$$;

CREATE TABLE public.streamer_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  video_path text NOT NULL,
  thumbnail_url text,
  category text NOT NULL DEFAULT 'Geral',
  duration_seconds integer NOT NULL DEFAULT 0,
  price_cents integer NOT NULL DEFAULT 0,
  access_type text NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'pending',
  is_featured boolean NOT NULL DEFAULT false,
  views_count integer NOT NULL DEFAULT 0,
  likes_count integer NOT NULL DEFAULT 0,
  saves_count integer NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.streamer_videos TO authenticated;
GRANT ALL ON public.streamer_videos TO service_role;
ALTER TABLE public.streamer_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read published or own" ON public.streamer_videos FOR SELECT TO authenticated USING (status = 'published' OR creator_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "authorized insert" ON public.streamer_videos FOR INSERT TO authenticated WITH CHECK (creator_id = auth.uid() AND public.can_publish_streamer(auth.uid()));
CREATE POLICY "own or admin update" ON public.streamer_videos FOR UPDATE TO authenticated USING (creator_id = auth.uid() OR public.is_admin(auth.uid())) WITH CHECK (creator_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "own or admin delete" ON public.streamer_videos FOR DELETE TO authenticated USING (creator_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.guard_streamer_video() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.access_type NOT IN ('free','paid','subscription') THEN RAISE EXCEPTION 'invalid access_type'; END IF;
  IF NEW.status NOT IN ('draft','pending','published','rejected','suspended') THEN RAISE EXCEPTION 'invalid status'; END IF;
  IF NEW.price_cents < 0 THEN RAISE EXCEPTION 'invalid price'; END IF;
  IF length(NEW.title) < 1 OR length(NEW.title) > 120 THEN RAISE EXCEPTION 'invalid title'; END IF;
  IF auth.uid() IS NOT NULL AND NOT public.is_admin(auth.uid()) THEN
    IF NEW.status NOT IN ('draft','pending') THEN NEW.status := 'pending'; END IF;
    IF TG_OP = 'UPDATE' THEN
      NEW.views_count := OLD.views_count; NEW.likes_count := OLD.likes_count; NEW.saves_count := OLD.saves_count;
      NEW.is_featured := OLD.is_featured; NEW.creator_id := OLD.creator_id;
      IF OLD.status = 'suspended' THEN NEW.status := 'suspended'; END IF;
    ELSE
      NEW.views_count := 0; NEW.likes_count := 0; NEW.saves_count := 0; NEW.is_featured := false;
    END IF;
  END IF;
  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN NEW.published_at := now(); END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER guard_streamer_video BEFORE INSERT OR UPDATE ON public.streamer_videos FOR EACH ROW EXECUTE FUNCTION public.guard_streamer_video();

CREATE TABLE public.streamer_video_likes (
  user_id uuid NOT NULL, video_id uuid NOT NULL REFERENCES public.streamer_videos(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, video_id));
CREATE TABLE public.streamer_video_saves (
  user_id uuid NOT NULL, video_id uuid NOT NULL REFERENCES public.streamer_videos(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, video_id));
CREATE TABLE public.streamer_video_history (
  user_id uuid NOT NULL, video_id uuid NOT NULL REFERENCES public.streamer_videos(id) ON DELETE CASCADE,
  progress_seconds integer NOT NULL DEFAULT 0, completed boolean NOT NULL DEFAULT false,
  last_watched_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, video_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.streamer_video_likes, public.streamer_video_saves, public.streamer_video_history TO authenticated;
GRANT ALL ON public.streamer_video_likes, public.streamer_video_saves, public.streamer_video_history TO service_role;
ALTER TABLE public.streamer_video_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streamer_video_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streamer_video_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own likes" ON public.streamer_video_likes FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own saves" ON public.streamer_video_saves FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own history" ON public.streamer_video_history FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.streamer_count_trigger() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d int := CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE -1 END; vid uuid := COALESCE(NEW.video_id, OLD.video_id);
BEGIN
  IF TG_TABLE_NAME = 'streamer_video_likes' THEN
    UPDATE streamer_videos SET likes_count = GREATEST(likes_count + d, 0) WHERE id = vid;
  ELSE
    UPDATE streamer_videos SET saves_count = GREATEST(saves_count + d, 0) WHERE id = vid;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER likes_count AFTER INSERT OR DELETE ON public.streamer_video_likes FOR EACH ROW EXECUTE FUNCTION public.streamer_count_trigger();
CREATE TRIGGER saves_count AFTER INSERT OR DELETE ON public.streamer_video_saves FOR EACH ROW EXECUTE FUNCTION public.streamer_count_trigger();

CREATE TABLE public.streamer_video_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL, video_id uuid NOT NULL REFERENCES public.streamer_videos(id) ON DELETE CASCADE,
  amount_cents integer NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'pending',
  purchased_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  UNIQUE (user_id, video_id));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.streamer_video_purchases TO authenticated;
GRANT ALL ON public.streamer_video_purchases TO service_role;
ALTER TABLE public.streamer_video_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own or admin purchases" ON public.streamer_video_purchases FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "admin manage purchases" ON public.streamer_video_purchases FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.streamer_request_purchase(_video_id uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v streamer_videos; _uid uuid := auth.uid();
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO v FROM streamer_videos WHERE id = _video_id AND status = 'published';
  IF NOT FOUND THEN RAISE EXCEPTION 'Vídeo indisponível'; END IF;
  INSERT INTO streamer_video_purchases (user_id, video_id, amount_cents)
  VALUES (_uid, _video_id, v.price_cents) ON CONFLICT (user_id, video_id) DO NOTHING;
  RETURN (SELECT payment_status FROM streamer_video_purchases WHERE user_id = _uid AND video_id = _video_id);
END $$;

CREATE OR REPLACE FUNCTION public.streamer_has_subscription(_uid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM premium_subscriptions WHERE user_id = _uid AND status = 'active' AND (expires_at IS NULL OR expires_at > now()));
$$;

CREATE OR REPLACE FUNCTION public.streamer_can_watch(_video_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM streamer_videos v WHERE v.id = _video_id AND (
      v.creator_id = auth.uid() OR public.is_admin(auth.uid())
      OR (v.status = 'published' AND (
        v.access_type = 'free'
        OR public.streamer_has_subscription(auth.uid())
        OR (v.access_type = 'paid' AND EXISTS (SELECT 1 FROM streamer_video_purchases p WHERE p.video_id = v.id AND p.user_id = auth.uid() AND p.payment_status = 'paid'))
      ))));
$$;

CREATE OR REPLACE FUNCTION public.start_streamer_trial() RETURNS timestamptz
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _exp timestamptz := now() + interval '30 days';
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF EXISTS (SELECT 1 FROM premium_subscriptions WHERE user_id = _uid AND payment_id = 'streamer_trial_30d') THEN
    RAISE EXCEPTION 'Teste já utilizado';
  END IF;
  INSERT INTO premium_subscriptions (user_id, status, payment_id, expires_at) VALUES (_uid, 'active', 'streamer_trial_30d', _exp);
  RETURN _exp;
END $$;

CREATE OR REPLACE FUNCTION public.streamer_register_view(_video_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.streamer_can_watch(_video_id) THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM streamer_video_history WHERE user_id = auth.uid() AND video_id = _video_id AND last_watched_at > now() - interval '30 minutes') THEN
    UPDATE streamer_video_history SET last_watched_at = now() WHERE user_id = auth.uid() AND video_id = _video_id;
    RETURN;
  END IF;
  UPDATE streamer_videos SET views_count = views_count + 1 WHERE id = _video_id;
  INSERT INTO streamer_video_history (user_id, video_id) VALUES (auth.uid(), _video_id)
  ON CONFLICT (user_id, video_id) DO UPDATE SET last_watched_at = now();
END $$;

REVOKE EXECUTE ON FUNCTION public.can_publish_streamer(uuid), public.streamer_request_purchase(uuid), public.streamer_has_subscription(uuid), public.streamer_can_watch(uuid), public.start_streamer_trial(), public.streamer_register_view(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_publish_streamer(uuid), public.streamer_request_purchase(uuid), public.streamer_has_subscription(uuid), public.streamer_can_watch(uuid), public.start_streamer_trial(), public.streamer_register_view(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_streamer_video(), public.streamer_count_trigger() FROM PUBLIC, anon, authenticated;