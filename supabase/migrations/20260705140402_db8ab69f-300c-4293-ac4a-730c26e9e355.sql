
-- ============ user_shops ============
CREATE TABLE public.user_shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  thumbnail_url text,
  address text,
  region text NOT NULL,
  city text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_reason text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_shops TO authenticated;
GRANT ALL ON public.user_shops TO service_role;

ALTER TABLE public.user_shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved shops are viewable by authenticated"
  ON public.user_shops FOR SELECT TO authenticated
  USING (status = 'approved' OR owner_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Owner can insert own shop"
  ON public.user_shops FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owner or admin can update shop"
  ON public.user_shops FOR UPDATE TO authenticated
  USING (owner_id = auth.uid() OR public.is_admin(auth.uid()))
  WITH CHECK (owner_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Owner or admin can delete shop"
  ON public.user_shops FOR DELETE TO authenticated
  USING (owner_id = auth.uid() OR public.is_admin(auth.uid()));

-- Guard: non-admin owners cannot self-approve; editing content resets status to pending
CREATE OR REPLACE FUNCTION public.guard_user_shop_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.is_admin(auth.uid()) THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      NEW.reviewed_by := auth.uid();
      NEW.reviewed_at := now();
    END IF;
    RETURN NEW;
  END IF;

  -- Owner path: cannot change status/rejection_reason/reviewed_* directly
  NEW.status := OLD.status;
  NEW.rejection_reason := OLD.rejection_reason;
  NEW.reviewed_by := OLD.reviewed_by;
  NEW.reviewed_at := OLD.reviewed_at;

  -- If owner edited any user-editable field, send back to pending
  IF NEW.name IS DISTINCT FROM OLD.name
     OR NEW.description IS DISTINCT FROM OLD.description
     OR NEW.thumbnail_url IS DISTINCT FROM OLD.thumbnail_url
     OR NEW.address IS DISTINCT FROM OLD.address
     OR NEW.region IS DISTINCT FROM OLD.region
     OR NEW.city IS DISTINCT FROM OLD.city
  THEN
    NEW.status := 'pending';
    NEW.rejection_reason := NULL;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_user_shop_update
  BEFORE UPDATE ON public.user_shops
  FOR EACH ROW EXECUTE FUNCTION public.guard_user_shop_update();

CREATE TRIGGER trg_user_shops_updated_at
  BEFORE UPDATE ON public.user_shops
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_user_shops_status_region ON public.user_shops(status, region);
CREATE INDEX idx_user_shops_owner ON public.user_shops(owner_id);

-- ============ user_shop_products ============
CREATE TABLE public.user_shop_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.user_shops(id) ON DELETE CASCADE,
  photo_url text,
  title text NOT NULL,
  description text,
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  position integer NOT NULL DEFAULT 1 CHECK (position BETWEEN 1 AND 3),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (shop_id, position)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_shop_products TO authenticated;
GRANT ALL ON public.user_shop_products TO service_role;

ALTER TABLE public.user_shop_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products visible when shop visible"
  ON public.user_shop_products FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_shops s
    WHERE s.id = shop_id
      AND (s.status = 'approved' OR s.owner_id = auth.uid() OR public.is_admin(auth.uid()))
  ));

CREATE POLICY "Owner can insert products"
  ON public.user_shop_products FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_shops s
    WHERE s.id = shop_id AND s.owner_id = auth.uid()
  ));

CREATE POLICY "Owner can update products"
  ON public.user_shop_products FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_shops s
    WHERE s.id = shop_id AND s.owner_id = auth.uid()
  ));

CREATE POLICY "Owner or admin can delete products"
  ON public.user_shop_products FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_shops s
    WHERE s.id = shop_id AND (s.owner_id = auth.uid() OR public.is_admin(auth.uid()))
  ));

-- Max 3 products per shop
CREATE OR REPLACE FUNCTION public.enforce_shop_product_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  cnt int;
BEGIN
  SELECT count(*) INTO cnt FROM public.user_shop_products WHERE shop_id = NEW.shop_id;
  IF cnt >= 3 THEN
    RAISE EXCEPTION 'Cada loja pode ter no máximo 3 produtos';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_shop_product_limit
  BEFORE INSERT ON public.user_shop_products
  FOR EACH ROW EXECUTE FUNCTION public.enforce_shop_product_limit();

CREATE TRIGGER trg_user_shop_products_updated_at
  BEFORE UPDATE ON public.user_shop_products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Editing a product also resets the shop to pending review
CREATE OR REPLACE FUNCTION public.reset_shop_pending_on_product_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.user_shops
  SET status = 'pending', rejection_reason = NULL, updated_at = now()
  WHERE id = COALESCE(NEW.shop_id, OLD.shop_id)
    AND NOT public.is_admin(auth.uid());
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_products_reset_shop_pending
  AFTER INSERT OR UPDATE OR DELETE ON public.user_shop_products
  FOR EACH ROW EXECUTE FUNCTION public.reset_shop_pending_on_product_change();

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_shops;
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_shop_products;
