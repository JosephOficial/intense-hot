-- Add partner_age column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS partner_age integer;