CREATE TABLE public.party_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  title text NOT NULL,
  address text NOT NULL,
  event_date date NOT NULL,
  event_time time NOT NULL,
  description text,
  audio_url text,
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.party_events TO authenticated;
GRANT ALL ON public.party_events TO service_role;
ALTER TABLE public.party_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users view published party events"
ON public.party_events FOR SELECT TO authenticated
USING (is_published OR public.is_admin(auth.uid()));
CREATE POLICY "Admins create party events"
ON public.party_events FOR INSERT TO authenticated
WITH CHECK (public.is_admin(auth.uid()) AND admin_id = auth.uid());
CREATE POLICY "Admins update party events"
ON public.party_events FOR UPDATE TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins delete party events"
ON public.party_events FOR DELETE TO authenticated
USING (public.is_admin(auth.uid()));
CREATE TRIGGER update_party_events_updated_at
BEFORE UPDATE ON public.party_events
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.party_event_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.party_events(id) ON DELETE CASCADE,
  media_type text NOT NULL,
  media_url text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT party_event_media_type_valid CHECK (media_type IN ('image', 'video')),
  CONSTRAINT party_event_media_position_valid CHECK (position >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.party_event_media TO authenticated;
GRANT ALL ON public.party_event_media TO service_role;
ALTER TABLE public.party_event_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users view published party media"
ON public.party_event_media FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.party_events e
  WHERE e.id = event_id AND (e.is_published OR public.is_admin(auth.uid()))
));
CREATE POLICY "Admins create party media"
ON public.party_event_media FOR INSERT TO authenticated
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins update party media"
ON public.party_event_media FOR UPDATE TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins delete party media"
ON public.party_event_media FOR DELETE TO authenticated
USING (public.is_admin(auth.uid()));
CREATE INDEX party_event_media_event_position_idx ON public.party_event_media(event_id, position);

CREATE TABLE public.party_event_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.party_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.party_event_participants TO authenticated;
GRANT ALL ON public.party_event_participants TO service_role;
ALTER TABLE public.party_event_participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users view party participants"
ON public.party_event_participants FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.party_events e
  WHERE e.id = event_id AND (e.is_published OR public.is_admin(auth.uid()))
));
CREATE POLICY "Users join party events as themselves"
ON public.party_event_participants FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users leave party events or admins remove them"
ON public.party_event_participants FOR DELETE TO authenticated
USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE INDEX party_event_participants_event_idx ON public.party_event_participants(event_id);

CREATE TABLE public.party_event_notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.party_events(id) ON DELETE CASCADE,
  admin_id uuid NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.party_event_notices TO authenticated;
GRANT ALL ON public.party_event_notices TO service_role;
ALTER TABLE public.party_event_notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users view published party notices"
ON public.party_event_notices FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.party_events e
  WHERE e.id = event_id AND (e.is_published OR public.is_admin(auth.uid()))
));
CREATE POLICY "Admins create party notices"
ON public.party_event_notices FOR INSERT TO authenticated
WITH CHECK (public.is_admin(auth.uid()) AND admin_id = auth.uid());
CREATE POLICY "Admins update party notices"
ON public.party_event_notices FOR UPDATE TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins delete party notices"
ON public.party_event_notices FOR DELETE TO authenticated
USING (public.is_admin(auth.uid()));
CREATE TRIGGER update_party_event_notices_updated_at
BEFORE UPDATE ON public.party_event_notices
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX party_event_notices_event_created_idx ON public.party_event_notices(event_id, created_at DESC);

CREATE POLICY "Admins manage party event files"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'user-content' AND (storage.foldername(name))[1] = 'party-events' AND public.is_admin(auth.uid()))
WITH CHECK (bucket_id = 'user-content' AND (storage.foldername(name))[1] = 'party-events' AND public.is_admin(auth.uid()));

ALTER PUBLICATION supabase_realtime ADD TABLE public.party_event_participants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.party_event_notices;