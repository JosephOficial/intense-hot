-- 1. Adicionar colunas na tabela profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS referrals INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES profiles(id) ON DELETE SET NULL;

-- Criar índice para otimizar buscas
CREATE INDEX IF NOT EXISTS idx_profiles_referral_code ON profiles(referral_code);

-- 2. Criar tabela de comissões
CREATE TABLE IF NOT EXISTS referral_commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  referred_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES premium_subscriptions(id) ON DELETE SET NULL,
  amount_cents INTEGER NOT NULL,
  original_amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'credited', 'failed')),
  credited_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS para comissões
ALTER TABLE referral_commissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own commissions"
ON referral_commissions FOR SELECT
TO authenticated
USING (
  referrer_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_commissions_referrer ON referral_commissions(referrer_id);
CREATE INDEX IF NOT EXISTS idx_commissions_status ON referral_commissions(status);

-- 3. Função para gerar próximo código sequencial
CREATE OR REPLACE FUNCTION generate_next_referral_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  next_code TEXT;
  max_code TEXT;
  code_number INTEGER;
BEGIN
  SELECT referral_code INTO max_code
  FROM profiles
  WHERE referral_code ~ '^\d+$'
  ORDER BY CAST(referral_code AS INTEGER) DESC
  LIMIT 1;
  
  IF max_code IS NULL THEN
    RETURN '01';
  END IF;
  
  code_number := CAST(max_code AS INTEGER) + 1;
  next_code := LPAD(code_number::TEXT, 2, '0');
  
  RETURN next_code;
END;
$$;

-- 4. Trigger para gerar código automaticamente
CREATE OR REPLACE FUNCTION assign_referral_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := generate_next_referral_code();
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_assign_referral_code ON profiles;
CREATE TRIGGER trigger_assign_referral_code
BEFORE INSERT ON profiles
FOR EACH ROW
EXECUTE FUNCTION assign_referral_code();

-- 5. Função para incrementar saldo
CREATE OR REPLACE FUNCTION increment_balance(p_user_id UUID, p_amount INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_balance INTEGER;
BEGIN
  INSERT INTO creator_balances (user_id, available_balance_cents, total_earned_cents)
  VALUES (p_user_id, p_amount, p_amount)
  ON CONFLICT (user_id) DO UPDATE
  SET 
    available_balance_cents = creator_balances.available_balance_cents + p_amount,
    total_earned_cents = creator_balances.total_earned_cents + p_amount,
    updated_at = NOW()
  RETURNING available_balance_cents INTO new_balance;
  
  RETURN new_balance;
END;
$$;

-- 6. Atualizar perfis existentes com códigos
DO $$
DECLARE
  profile_record RECORD;
  code_counter INTEGER := 1;
BEGIN
  FOR profile_record IN 
    SELECT id FROM profiles WHERE referral_code IS NULL ORDER BY created_at
  LOOP
    UPDATE profiles 
    SET referral_code = LPAD(code_counter::TEXT, 2, '0')
    WHERE id = profile_record.id;
    
    code_counter := code_counter + 1;
  END LOOP;
END $$;