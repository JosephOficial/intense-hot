-- Rename the user-facing currency label: "Pimentas" -> "Estrelas" (⭐).
-- Only the raised message text changes; table/column/function names stay as they are.

CREATE OR REPLACE FUNCTION public.buy_pepper_package(_package_id text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _p int; _c int; _bal int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT p, c INTO _p, _c FROM (VALUES ('p10',10,1000),('p30',30,2700),('p60',60,5000),('p120',120,9000)) AS t(id,p,c) WHERE id = _package_id;
  IF _p IS NULL THEN RAISE EXCEPTION 'Pacote inválido'; END IF;
  INSERT INTO pepper_orders (user_id, package_id, peppers, amount_cents) VALUES (_uid, _package_id, _p, _c);
  INSERT INTO pepper_wallets (user_id, balance) VALUES (_uid, _p)
  ON CONFLICT (user_id) DO UPDATE SET balance = pepper_wallets.balance + _p, updated_at = now()
  RETURNING balance INTO _bal;
  RETURN _bal;
END $$;

CREATE OR REPLACE FUNCTION public.buy_promoter_media(_media_id uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); m promoter_media; _bal int; _share int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO m FROM promoter_media WHERE id = _media_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Conteúdo indisponível'; END IF;
  IF m.promoter_id = _uid THEN RAISE EXCEPTION 'Este conteúdo é seu'; END IF;
  IF EXISTS (SELECT 1 FROM promoter_media_purchases WHERE user_id = _uid AND media_id = _media_id) THEN
    RETURN (SELECT balance FROM pepper_wallets WHERE user_id = _uid);
  END IF;
  UPDATE pepper_wallets SET balance = balance - m.price_peppers, updated_at = now()
   WHERE user_id = _uid AND balance >= m.price_peppers RETURNING balance INTO _bal;
  IF _bal IS NULL THEN RAISE EXCEPTION 'Estrelas insuficientes'; END IF;
  INSERT INTO promoter_media_purchases (user_id, media_id, price_peppers) VALUES (_uid, _media_id, m.price_peppers);
  _share := m.price_peppers / 2;
  IF _share > 0 THEN
    INSERT INTO pepper_wallets (user_id, balance, earned_total) VALUES (m.promoter_id, _share, _share)
    ON CONFLICT (user_id) DO UPDATE SET balance = pepper_wallets.balance + _share,
      earned_total = pepper_wallets.earned_total + _share, updated_at = now();
  END IF;
  RETURN _bal;
END $$;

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
  IF _bal IS NULL THEN RAISE EXCEPTION 'Estrelas insuficientes'; END IF;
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

REVOKE EXECUTE ON FUNCTION public.buy_pepper_package(text), public.buy_promoter_media(uuid), public.buy_creator_subscription(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.buy_pepper_package(text), public.buy_promoter_media(uuid), public.buy_creator_subscription(uuid, text) TO authenticated;