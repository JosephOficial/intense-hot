-- Create direct_message_settings table for temporary message preferences
CREATE TABLE IF NOT EXISTS public.direct_message_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL,
  user2_id UUID NOT NULL,
  countdown_enabled BOOLEAN DEFAULT false,
  duration_seconds INTEGER DEFAULT 9,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user1_id, user2_id)
);

-- Enable RLS
ALTER TABLE public.direct_message_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own settings"
  ON public.direct_message_settings FOR SELECT
  USING (auth.uid() IN (user1_id, user2_id));

CREATE POLICY "Users can insert their own settings"
  ON public.direct_message_settings FOR INSERT
  WITH CHECK (auth.uid() IN (user1_id, user2_id));

CREATE POLICY "Users can update their own settings"
  ON public.direct_message_settings FOR UPDATE
  USING (auth.uid() IN (user1_id, user2_id))
  WITH CHECK (auth.uid() IN (user1_id, user2_id));

-- Trigger to update updated_at
CREATE TRIGGER update_direct_message_settings_updated_at
  BEFORE UPDATE ON public.direct_message_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();