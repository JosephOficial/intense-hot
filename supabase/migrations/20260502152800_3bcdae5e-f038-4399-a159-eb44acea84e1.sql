CREATE TABLE IF NOT EXISTS public.archived_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  other_user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, other_user_id)
);

ALTER TABLE public.archived_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own archived conversations"
ON public.archived_conversations FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can archive their own conversations"
ON public.archived_conversations FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unarchive their own conversations"
ON public.archived_conversations FOR DELETE
USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_archived_conversations_user ON public.archived_conversations(user_id);