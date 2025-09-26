-- Fix foreign key constraint to allow NULL on delete
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_creator_profile_id_fkey;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_creator_profile_id_fkey 
FOREIGN KEY (creator_profile_id) 
REFERENCES public.creator_profiles(id) 
ON DELETE SET NULL;

-- Remove example creator profiles safely
-- First, clear any references in profiles table
UPDATE public.profiles 
SET creator_profile_id = NULL 
WHERE creator_profile_id IN (
  SELECT id FROM public.creator_profiles 
  WHERE username IN ('loiradocorno', 'reed', 'ketlin_grois', 'gabylopez')
);

-- Then delete the example creator profiles
DELETE FROM public.creator_profiles 
WHERE username IN ('loiradocorno', 'reed', 'ketlin_grois', 'gabylopez');