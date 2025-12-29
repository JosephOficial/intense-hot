-- Add admin customization columns to user_roles table
ALTER TABLE public.user_roles 
ADD COLUMN IF NOT EXISTS line_color TEXT DEFAULT '#ff0000',
ADD COLUMN IF NOT EXISTS text_color TEXT DEFAULT '#ffffff';

-- Update existing admin record with default colors
UPDATE public.user_roles 
SET line_color = '#ff0000', text_color = '#ffffff'
WHERE line_color IS NULL OR text_color IS NULL;