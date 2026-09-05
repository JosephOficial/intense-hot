CREATE TABLE public.admin_live_shows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  title text NOT NULL DEFAULT 'Live do ADM',
  media jsonb NOT NULL DEFAULT '[]'::jsonb,
  starts_at timestamptz,
  ends_at timestamptz,
  is_enabled boolean NOT NULL DEFAULT true,
  slide_seconds integer NOT NULL DEFAULT 8,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.admin_live_shows TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.admin_live_shows TO authenticated;
GRANT ALL ON public.admin_live_shows TO service_role;

ALTER TABLE public.admin_live_shows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Logged users can view enabled admin lives"
ON public.admin_live_shows FOR SELECT TO authenticated
USING (is_enabled = true OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can create admin lives"
ON public.admin_live_shows FOR INSERT TO authenticated
WITH CHECK (public.is_admin(auth.uid()) AND admin_id = auth.uid());

CREATE POLICY "Admins can update admin lives"
ON public.admin_live_shows FOR UPDATE TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete admin lives"
ON public.admin_live_shows FOR DELETE TO authenticated
USING (public.is_admin(auth.uid()));

CREATE TRIGGER trg_admin_live_shows_updated_at
BEFORE UPDATE ON public.admin_live_shows
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();