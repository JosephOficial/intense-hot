CREATE OR REPLACE FUNCTION public.start_free_trial()
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _exp timestamptz := now() + interval '45 days';
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  IF EXISTS (SELECT 1 FROM premium_subscriptions WHERE user_id = _uid AND payment_id = 'free_trial_45d') THEN
    RAISE EXCEPTION 'Período grátis já utilizado';
  END IF;
  INSERT INTO premium_subscriptions (user_id, status, payment_id, expires_at)
  VALUES (_uid, 'active', 'free_trial_45d', _exp);
  INSERT INTO profiles_private (user_id, payment_status, payment_due_date)
  VALUES (_uid, 'pending', _exp)
  ON CONFLICT (user_id) DO UPDATE SET payment_status = 'pending', payment_due_date = _exp;
  RETURN _exp;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.start_free_trial() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_free_trial() TO authenticated;