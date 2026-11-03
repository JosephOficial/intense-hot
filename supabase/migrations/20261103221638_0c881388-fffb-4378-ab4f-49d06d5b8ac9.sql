CREATE TABLE public.promoter_permissions (
  user_id uuid PRIMARY KEY,
  granted_by uuid,
  granted_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.promoter_permissions TO authenticated;
GRANT ALL ON public.promoter_permissions TO service_role;
ALTER TABLE public.promoter_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "promoters readable" ON public.promoter_permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin grants promoter" ON public.promoter_permissions FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "admin revokes promoter" ON public.promoter_permissions FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.is_promoter(_uid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM promoter_permissions WHERE user_id = _uid);
$$;

CREATE TABLE public.pepper_wallets (
  user_id uuid PRIMARY KEY,
  balance integer NOT NULL DEFAULT 0,
  earned_total integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pepper_wallets TO authenticated;
GRANT ALL ON public.pepper_wallets TO service_role;
ALTER TABLE public.pepper_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own wallet" ON public.pepper_wallets FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE TABLE public.pepper_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  package_id text NOT NULL,
  peppers integer NOT NULL,
  amount_cents integer NOT NULL,
  status text NOT NULL DEFAULT 'paid',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.pepper_orders TO authenticated;
GRANT ALL ON public.pepper_orders TO service_role;
ALTER TABLE public.pepper_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own orders" ON public.pepper_orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE TABLE public.promoter_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  promoter_id uuid NOT NULL,
  media_type text NOT NULL,
  title text,
  file_path text NOT NULL,
  preview_path text NOT NULL,
  price_peppers integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX promoter_media_promoter_idx ON public.promoter_media(promoter_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.promoter_media TO authenticated;
GRANT ALL ON public.promoter_media TO service_role;
ALTER TABLE public.promoter_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "media listed" ON public.promoter_media FOR SELECT TO authenticated USING (true);
CREATE POLICY "promoter publishes" ON public.promoter_media FOR INSERT TO authenticated
  WITH CHECK (promoter_id = auth.uid() AND public.is_promoter(auth.uid())
    AND media_type IN ('photo','video') AND price_peppers BETWEEN 1 AND 10000
    AND split_part(file_path,'/',1) = auth.uid()::text AND split_part(preview_path,'/',1) = auth.uid()::text);
CREATE POLICY "owner or admin deletes" ON public.promoter_media FOR DELETE TO authenticated
  USING (promoter_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE TABLE public.promoter_media_purchases (
  user_id uuid NOT NULL,
  media_id uuid NOT NULL REFERENCES public.promoter_media(id) ON DELETE CASCADE,
  price_peppers integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, media_id)
);
GRANT SELECT ON public.promoter_media_purchases TO authenticated;
GRANT ALL ON public.promoter_media_purchases TO service_role;
ALTER TABLE public.promoter_media_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own purchases" ON public.promoter_media_purchases FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin(auth.uid())
    OR EXISTS (SELECT 1 FROM promoter_media m WHERE m.id = media_id AND m.promoter_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.promoter_can_view(_media_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM promoter_media m WHERE m.id = _media_id AND (
      m.promoter_id = auth.uid() OR public.is_admin(auth.uid())
      OR EXISTS (SELECT 1 FROM promoter_media_purchases p WHERE p.media_id = m.id AND p.user_id = auth.uid())));
$$;

-- Simulated PIX: credits peppers immediately. Packages defined server-side.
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

-- Buy media: deduct buyer, credit promoter 50% (floor).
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
  IF _bal IS NULL THEN RAISE EXCEPTION 'Pimentas insuficientes'; END IF;
  INSERT INTO promoter_media_purchases (user_id, media_id, price_peppers) VALUES (_uid, _media_id, m.price_peppers);
  _share := m.price_peppers / 2;
  IF _share > 0 THEN
    INSERT INTO pepper_wallets (user_id, balance, earned_total) VALUES (m.promoter_id, _share, _share)
    ON CONFLICT (user_id) DO UPDATE SET balance = pepper_wallets.balance + _share,
      earned_total = pepper_wallets.earned_total + _share, updated_at = now();
  END IF;
  RETURN _bal;
END $$;

REVOKE EXECUTE ON FUNCTION public.is_promoter(uuid), public.promoter_can_view(uuid), public.buy_pepper_package(text), public.buy_promoter_media(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_promoter(uuid), public.promoter_can_view(uuid), public.buy_pepper_package(text), public.buy_promoter_media(uuid) TO authenticated;

-- Storage policies (bucket created separately): <uid>/full/* and <uid>/preview/*
CREATE POLICY "promoter uploads own" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'promoter-media' AND (storage.foldername(name))[1] = auth.uid()::text AND public.is_promoter(auth.uid()));
CREATE POLICY "promoter deletes own" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'promoter-media' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin(auth.uid())));
CREATE POLICY "promoter previews readable" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'promoter-media' AND (storage.foldername(name))[2] = 'preview');
CREATE POLICY "promoter full when allowed" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'promoter-media' AND (storage.foldername(name))[2] = 'full' AND (
    (storage.foldername(name))[1] = auth.uid()::text OR public.is_admin(auth.uid())
    OR EXISTS (SELECT 1 FROM public.promoter_media m WHERE m.file_path = name AND public.promoter_can_view(m.id))));