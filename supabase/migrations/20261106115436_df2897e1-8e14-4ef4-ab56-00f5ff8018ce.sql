CREATE OR REPLACE FUNCTION public.streamer_can_watch(_video_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM streamer_videos v WHERE v.id = _video_id AND (
      v.creator_id = auth.uid() OR public.is_admin(auth.uid())
      OR (v.status = 'published' AND EXISTS (
        SELECT 1 FROM streamer_creator_subscriptions s
        WHERE s.creator_id = v.creator_id AND s.user_id = auth.uid() AND s.expires_at > now()))));
$function$;

CREATE OR REPLACE FUNCTION public.streamer_can_preview(_path text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (SELECT 1 FROM streamer_videos v WHERE v.video_path = _path AND v.status = 'published');
$$;
REVOKE EXECUTE ON FUNCTION public.streamer_can_preview(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.streamer_can_preview(text) TO authenticated;

CREATE POLICY "Streamer published previews" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'streamer-videos' AND public.streamer_can_preview(name));

CREATE OR REPLACE FUNCTION public.buy_creator_subscription(_creator_id uuid, _period text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); p streamer_creator_plans; _price int; _bal int; _share int; _int interval; _base timestamptz;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF _uid = _creator_id THEN RAISE EXCEPTION 'Este perfil é seu'; END IF;
  SELECT * INTO p FROM streamer_creator_plans WHERE creator_id = _creator_id;
  IF _period = 'weekly' THEN _price := coalesce(p.weekly_peppers, 10); _int := interval '7 days';
  ELSIF _period = 'monthly' THEN _price := coalesce(p.monthly_peppers, 30); _int := interval '1 month';
  ELSIF _period = 'yearly' THEN _price := coalesce(p.yearly_peppers, 300); _int := interval '1 year';
  ELSE RAISE EXCEPTION 'Período inválido'; END IF;
  IF _price <= 0 THEN RAISE EXCEPTION 'Plano indisponível'; END IF;
  UPDATE pepper_wallets SET balance = balance - _price, updated_at = now()
   WHERE user_id = _uid AND balance >= _price RETURNING balance INTO _bal;
  IF _bal IS NULL THEN RAISE EXCEPTION 'Pimentas insuficientes'; END IF;
  SELECT greatest(now(), coalesce(max(expires_at), now())) INTO _base FROM streamer_creator_subscriptions
   WHERE user_id = _uid AND creator_id = _creator_id;
  INSERT INTO streamer_creator_subscriptions (user_id, creator_id, period, price_peppers, expires_at)
   VALUES (_uid, _creator_id, _period, _price, _base + _int);
  _share := _price / 2;
  IF _share > 0 THEN
    INSERT INTO pepper_wallets (user_id, balance, earned_total) VALUES (_creator_id, _share, _share)
    ON CONFLICT (user_id) DO UPDATE SET balance = pepper_wallets.balance + _share,
      earned_total = pepper_wallets.earned_total + _share, updated_at = now();
  END IF;
  RETURN _bal;
END $$;