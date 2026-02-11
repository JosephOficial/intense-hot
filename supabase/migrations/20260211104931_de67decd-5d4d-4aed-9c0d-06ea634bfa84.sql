
-- Create table to store IPTV/M3U source URLs
CREATE TABLE public.iptv_sources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  label TEXT,
  source_type TEXT NOT NULL DEFAULT 'M3U',
  last_synced_at TIMESTAMP WITH TIME ZONE,
  channels_found INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add unique constraint on URL to avoid duplicates
ALTER TABLE public.iptv_sources ADD CONSTRAINT iptv_sources_url_unique UNIQUE (url);

-- Enable RLS
ALTER TABLE public.iptv_sources ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view sources
CREATE POLICY "Authenticated users can view IPTV sources"
ON public.iptv_sources FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Only admins can insert/update/delete
CREATE POLICY "Admins can manage IPTV sources"
ON public.iptv_sources FOR ALL
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Also allow any authenticated user to insert (so import dialog works for everyone)
CREATE POLICY "Users can add IPTV sources"
ON public.iptv_sources FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);
