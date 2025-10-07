-- Add payment fields to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS payment_due_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS paid_at timestamp with time zone;

-- Create index for payment queries
CREATE INDEX IF NOT EXISTS idx_profiles_payment_status ON profiles(payment_status);
CREATE INDEX IF NOT EXISTS idx_profiles_payment_due_date ON profiles(payment_due_date);

-- Add comment to document payment_status values
COMMENT ON COLUMN profiles.payment_status IS 'Payment status: pending, paid, or overdue';