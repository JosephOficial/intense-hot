
-- Table to sync TV data per user profile
CREATE TABLE public.tv_user_data (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE,
  favorites jsonb DEFAULT '[]'::jsonb,
  history jsonb DEFAULT '[]'::jsonb,
  quad_slots jsonb DEFAULT '[]'::jsonb,
  custom_channels jsonb DEFAULT '[]'::jsonb,
  outdated_ids jsonb DEFAULT '[]'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.tv_user_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own tv data"
  ON public.tv_user_data FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tv data"
  ON public.tv_user_data FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tv data"
  ON public.tv_user_data FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tv data"
  ON public.tv_user_data FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER update_tv_user_data_updated_at
  BEFORE UPDATE ON public.tv_user_data
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Table for real-time TV viewer presence
CREATE TABLE public.tv_viewers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  channel_id integer,
  avatar_url text,
  full_name text,
  last_seen_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.tv_viewers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view tv viewers"
  ON public.tv_viewers FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert their own viewer record"
  ON public.tv_viewers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own viewer record"
  ON public.tv_viewers FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own viewer record"
  ON public.tv_viewers FOR DELETE
  USING (auth.uid() = user_id);

-- Enable realtime for tv_viewers
ALTER PUBLICATION supabase_realtime ADD TABLE tv_viewers;
