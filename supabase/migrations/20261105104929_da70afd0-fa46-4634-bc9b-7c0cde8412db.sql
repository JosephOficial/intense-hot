CREATE TABLE public.streamer_creator_plans (
  creator_id uuid PRIMARY KEY,
  weekly_peppers integer, monthly_peppers integer, yearly_peppers integer,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.streamer_creator_plans TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.streamer_creator_plans TO authenticated;
GRANT ALL ON public.streamer_creator_plans TO service_role;
ALTER TABLE public.streamer_creator_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "plans readable" ON public.streamer_creator_plans FOR SELECT TO authenticated USING (true);
CREATE POLICY "creator manages plans" ON public.streamer_creator_plans FOR ALL TO authenticated
  USING (creator_id = auth.uid()) WITH CHECK (creator_id = auth.uid() AND coalesce(weekly_peppers,1) > 0 AND coalesce(monthly_peppers,1) > 0 AND coalesce(yearly_peppers,1) > 0);

CREATE TABLE public.streamer_creator_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL, creator_id uuid NOT NULL,
  period text NOT NULL, price_peppers integer NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.streamer_creator_subscriptions TO authenticated;
GRANT ALL ON public.streamer_creator_subscriptions TO service_role;
ALTER TABLE public.streamer_creator_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own subs" ON public.streamer_creator_subscriptions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR creator_id = auth.uid());

CREATE OR REPLACE FUNCTION public.buy_creator_subscription(_creator_id uuid, _period text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); p streamer_creator_plans; _price int; _bal int; _share int; _int interval; _base timestamptz;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF _uid = _creator_id THEN RAISE EXCEPTION 'Este perfil é seu'; END IF;
  SELECT * INTO p FROM streamer_creator_plans WHERE creator_id = _creator_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Plano indisponível'; END IF;
  IF _period = 'weekly' THEN _price := p.weekly_peppers; _int := interval '7 days';
  ELSIF _period = 'monthly' THEN _price := p.monthly_peppers; _int := interval '1 month';
  ELSIF _period = 'yearly' THEN _price := p.yearly_peppers; _int := interval '1 year';
  ELSE RAISE EXCEPTION 'Período inválido'; END IF;
  IF _price IS NULL OR _price <= 0 THEN RAISE EXCEPTION 'Plano indisponível'; END IF;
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
REVOKE EXECUTE ON FUNCTION public.buy_creator_subscription(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.buy_creator_subscription(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.streamer_can_watch(_video_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM streamer_videos v WHERE v.id = _video_id AND (
      v.creator_id = auth.uid() OR public.is_admin(auth.uid())
      OR (v.status = 'published' AND (
        v.access_type = 'free'
        OR public.streamer_has_subscription(auth.uid())
        OR EXISTS (SELECT 1 FROM streamer_creator_subscriptions s WHERE s.creator_id = v.creator_id AND s.user_id = auth.uid() AND s.expires_at > now())
        OR (v.access_type = 'paid' AND EXISTS (SELECT 1 FROM streamer_video_purchases p WHERE p.video_id = v.id AND p.user_id = auth.uid() AND p.payment_status = 'paid'))
      ))));
$function$;