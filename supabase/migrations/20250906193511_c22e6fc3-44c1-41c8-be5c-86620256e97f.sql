-- Fix security issue: Drop the public_profiles view as it exposes user data without authentication
-- The view is not being used in the application and poses a security risk

DROP VIEW IF EXISTS public.public_profiles;