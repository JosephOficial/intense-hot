
-- Add unique constraint on user_id for tv_viewers to support upsert
CREATE UNIQUE INDEX IF NOT EXISTS tv_viewers_user_id_unique ON public.tv_viewers (user_id);
