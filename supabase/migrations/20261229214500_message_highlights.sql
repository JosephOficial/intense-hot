-- Destacar mensagem nas salas usando pimentas (compra simulada, sem cobrança real).

ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS highlight_peppers integer;

-- O app não pode gravar o destaque direto na tabela: só highlight_message(), que cobra as pimentas.
CREATE OR REPLACE FUNCTION public.protect_message_highlight() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN NEW.highlight_peppers := NULL;
    ELSE NEW.highlight_peppers := OLD.highlight_peppers;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS protect_message_highlight ON public.messages;
CREATE TRIGGER protect_message_highlight
BEFORE INSERT OR UPDATE ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.protect_message_highlight();

CREATE OR REPLACE FUNCTION public.highlight_message(_message_id uuid, _peppers integer) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _bal int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF _peppers IS NULL OR _peppers NOT BETWEEN 100 AND 10000 THEN RAISE EXCEPTION 'Valor inválido'; END IF;
  UPDATE messages SET highlight_peppers = _peppers
   WHERE id = _message_id AND user_id = _uid AND highlight_peppers IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Mensagem indisponível para destaque'; END IF;
  UPDATE pepper_wallets SET balance = balance - _peppers, updated_at = now()
   WHERE user_id = _uid AND balance >= _peppers RETURNING balance INTO _bal;
  IF _bal IS NULL THEN RAISE EXCEPTION 'Pimentas insuficientes'; END IF;
  RETURN _bal;
END $$;

REVOKE EXECUTE ON FUNCTION public.highlight_message(uuid, integer), public.protect_message_highlight() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.highlight_message(uuid, integer) TO authenticated;

-- Pacotes maiores, porque o destaque começa em 100 pimentas.
CREATE OR REPLACE FUNCTION public.buy_pepper_package(_package_id text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _p int; _c int; _bal int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT p, c INTO _p, _c FROM (VALUES
    ('p10',10,1000),('p30',30,2700),('p60',60,5000),('p120',120,9000),('p300',300,21000),('p500',500,32500)
  ) AS t(id,p,c) WHERE id = _package_id;
  IF _p IS NULL THEN RAISE EXCEPTION 'Pacote inválido'; END IF;
  INSERT INTO pepper_orders (user_id, package_id, peppers, amount_cents) VALUES (_uid, _package_id, _p, _c);
  INSERT INTO pepper_wallets (user_id, balance) VALUES (_uid, _p)
  ON CONFLICT (user_id) DO UPDATE SET balance = pepper_wallets.balance + _p, updated_at = now()
  RETURNING balance INTO _bal;
  RETURN _bal;
END $$;

-- A moeda volta a se chamar Pimentas também nas mensagens de erro.
DO $$
DECLARE f regprocedure;
BEGIN
  FOREACH f IN ARRAY ARRAY['public.buy_promoter_media(uuid)', 'public.buy_creator_subscription(uuid, text)']::regprocedure[] LOOP
    EXECUTE replace(pg_get_functiondef(f), 'Estrelas insuficientes', 'Pimentas insuficientes');
  END LOOP;
END $$;
