-- Casas de Swing: casas e agenda cadastradas pelo ADM.
CREATE TABLE public.swing_houses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  description text,
  image_url text NOT NULL,
  rating numeric(2,1) CHECK (rating BETWEEN 0 AND 5),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.swing_house_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  house_id uuid NOT NULL REFERENCES public.swing_houses(id) ON DELETE CASCADE,
  title text NOT NULL,
  event_date date NOT NULL,
  event_time time NOT NULL,
  description text,
  price text,
  highlight text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX swing_house_events_house_date_idx ON public.swing_house_events(house_id, event_date);

GRANT SELECT ON public.swing_houses, public.swing_house_events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.swing_houses, public.swing_house_events TO authenticated;
GRANT ALL ON public.swing_houses, public.swing_house_events TO service_role;

ALTER TABLE public.swing_houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swing_house_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published swing houses"
ON public.swing_houses FOR SELECT
USING (is_published OR public.is_admin(auth.uid()));
CREATE POLICY "Admins can insert swing houses"
ON public.swing_houses FOR INSERT TO authenticated
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can update swing houses"
ON public.swing_houses FOR UPDATE TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can delete swing houses"
ON public.swing_houses FOR DELETE TO authenticated
USING (public.is_admin(auth.uid()));

CREATE POLICY "Anyone can view events of published swing houses"
ON public.swing_house_events FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.swing_houses h
  WHERE h.id = house_id AND (h.is_published OR public.is_admin(auth.uid()))
));
CREATE POLICY "Admins can insert swing house events"
ON public.swing_house_events FOR INSERT TO authenticated
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can update swing house events"
ON public.swing_house_events FOR UPDATE TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can delete swing house events"
ON public.swing_house_events FOR DELETE TO authenticated
USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_swing_houses_updated_at
BEFORE UPDATE ON public.swing_houses
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_swing_house_events_updated_at
BEFORE UPDATE ON public.swing_house_events
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- As casas que já apareciam no app, para nada sumir da tela.
INSERT INTO public.swing_houses (id, name, location, image_url, rating) VALUES
  ('5a1e0000-0000-4000-8000-000000000001', 'Enigma Club', 'São Paulo, SP', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80', 4.8),
  ('5a1e0000-0000-4000-8000-000000000002', 'Swing do Prazer', 'Rio de Janeiro, RJ', 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80', 4.6),
  ('5a1e0000-0000-4000-8000-000000000003', 'Enigma Club', 'Belo Horizonte, MG', 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=1200&q=80', 4.7);

INSERT INTO public.swing_house_events (house_id, title, event_date, event_time, description, price, highlight) VALUES
  ('5a1e0000-0000-4000-8000-000000000001', 'CUCKOLDING', '2024-02-01', '22:00', 'Noite temática para casais e solteiros.', 'R$ 150,00', 'HOT WIVES'),
  ('5a1e0000-0000-4000-8000-000000000001', 'Pool Party de Verão', '2023-08-05', '14:00', 'Festa na piscina com música e diversão garantida.', NULL, NULL),
  ('5a1e0000-0000-4000-8000-000000000002', 'NOITE DO MÉNAGE', '2023-08-09', '23:00', 'CASAIS, HOMENS E MULHERES - NOITE AGITADA', 'R$ 190,00', 'HOT SINGLES'),
  ('5a1e0000-0000-4000-8000-000000000003', 'TERÇA NELA', '2023-07-30', '21:00', 'DEIXE A MULHER EM FOCO, ROLE DIFERENCIADO P/ HOMENS QUE GOSTAM DE DIVIDIR SUA MULHER', 'R$ 200,00', 'FREE STYLE'),
  ('5a1e0000-0000-4000-8000-000000000003', 'Festival de Verão', '2023-08-12', '15:00', 'Três dias de festa com atrações especiais.', NULL, NULL);
