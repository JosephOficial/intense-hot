-- Fix function search path issues by setting secure search_path
CREATE OR REPLACE FUNCTION public.update_creator_balance()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- When purchase is completed, add to creator balance
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    -- Insert or update creator balance
    INSERT INTO public.creator_balances (user_id, available_balance_cents, total_earned_cents)
    SELECT 
      cp.user_id,
      NEW.creator_share_cents,
      NEW.creator_share_cents
    FROM public.creator_profiles cp
    WHERE cp.id = NEW.creator_id
    ON CONFLICT (user_id) 
    DO UPDATE SET
      available_balance_cents = creator_balances.available_balance_cents + NEW.creator_share_cents,
      total_earned_cents = creator_balances.total_earned_cents + NEW.creator_share_cents,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;