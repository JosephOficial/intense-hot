-- Create balance table for creators
CREATE TABLE public.creator_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  available_balance_cents INTEGER NOT NULL DEFAULT 0,
  pending_balance_cents INTEGER NOT NULL DEFAULT 0,
  total_earned_cents INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create withdrawals table
CREATE TABLE public.creator_withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  bank_name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('conta_corrente', 'conta_poupanca')),
  agency TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_holder_name TEXT NOT NULL,
  account_holder_document TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creator_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_withdrawals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for creator_balances
CREATE POLICY "Users can view their own balance" 
ON public.creator_balances 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage balances" 
ON public.creator_balances 
FOR ALL 
USING (false) 
WITH CHECK (false);

-- RLS Policies for creator_withdrawals  
CREATE POLICY "Users can view their own withdrawals"
ON public.creator_withdrawals
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own withdrawals"
ON public.creator_withdrawals
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own withdrawals"
ON public.creator_withdrawals
FOR UPDATE
USING (auth.uid() = user_id);

-- Function to update balances when purchase is completed
CREATE OR REPLACE FUNCTION public.update_creator_balance()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update balance when purchase is completed
CREATE TRIGGER update_creator_balance_trigger
  AFTER UPDATE ON public.content_purchases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_creator_balance();

-- Update profiles table to reference creator_profiles
ALTER TABLE public.profiles ADD COLUMN creator_profile_id UUID REFERENCES public.creator_profiles(id);

-- Add unique constraint on user_id for creator_balances
ALTER TABLE public.creator_balances ADD CONSTRAINT creator_balances_user_id_unique UNIQUE (user_id);