-- Enable pgcrypto extension for encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create secure table for encrypted banking information
CREATE TABLE public.secure_banking_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  bank_name_encrypted BYTEA NOT NULL,
  account_type_encrypted BYTEA NOT NULL,
  agency_encrypted BYTEA NOT NULL,
  account_number_encrypted BYTEA NOT NULL,
  account_holder_name_encrypted BYTEA NOT NULL,
  account_holder_document_encrypted BYTEA NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS on secure banking info
ALTER TABLE public.secure_banking_info ENABLE ROW LEVEL SECURITY;

-- Only users can view their own encrypted banking data
CREATE POLICY "Users can view their own banking info"
ON public.secure_banking_info
FOR SELECT
USING (auth.uid() = user_id);

-- Only users can insert their own banking data
CREATE POLICY "Users can insert their own banking info"
ON public.secure_banking_info
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Only users can update their own banking data
CREATE POLICY "Users can update their own banking info"
ON public.secure_banking_info
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own banking data
CREATE POLICY "Users can delete their own banking info"
ON public.secure_banking_info
FOR DELETE
USING (auth.uid() = user_id);

-- Add banking_info_id to creator_withdrawals
ALTER TABLE public.creator_withdrawals 
ADD COLUMN banking_info_id UUID REFERENCES public.secure_banking_info(id);

-- Remove sensitive banking fields from creator_withdrawals
ALTER TABLE public.creator_withdrawals 
DROP COLUMN IF EXISTS bank_name,
DROP COLUMN IF EXISTS account_type,
DROP COLUMN IF EXISTS agency,
DROP COLUMN IF EXISTS account_number,
DROP COLUMN IF EXISTS account_holder_name,
DROP COLUMN IF EXISTS account_holder_document;

-- Create security definer functions for encryption/decryption
CREATE OR REPLACE FUNCTION public.encrypt_banking_field(plain_text TEXT, encryption_key TEXT)
RETURNS BYTEA
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN pgp_sym_encrypt(plain_text, encryption_key);
END;
$$;

CREATE OR REPLACE FUNCTION public.decrypt_banking_field(encrypted_data BYTEA, encryption_key TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN pgp_sym_decrypt(encrypted_data, encryption_key);
END;
$$;

-- Trigger to update updated_at
CREATE TRIGGER update_secure_banking_info_updated_at
BEFORE UPDATE ON public.secure_banking_info
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add index for faster lookups
CREATE INDEX idx_secure_banking_info_user_id ON public.secure_banking_info(user_id);

-- Log when banking data is modified (INSERT, UPDATE, DELETE)
CREATE OR REPLACE FUNCTION public.log_banking_data_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM log_security_event(
    CASE TG_OP 
      WHEN 'INSERT' THEN 'banking_data_created'
      WHEN 'UPDATE' THEN 'banking_data_updated'
      WHEN 'DELETE' THEN 'banking_data_deleted'
    END,
    'secure_banking_info',
    COALESCE(NEW.id::text, OLD.id::text)
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER log_banking_data_modifications
AFTER INSERT OR UPDATE OR DELETE ON public.secure_banking_info
FOR EACH ROW
EXECUTE FUNCTION public.log_banking_data_changes();