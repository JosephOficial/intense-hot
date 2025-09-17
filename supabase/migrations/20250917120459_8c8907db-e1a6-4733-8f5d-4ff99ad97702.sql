-- Create table to track message views globally
CREATE TABLE public.message_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL,
  user_id UUID NOT NULL,
  viewed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id)
);

-- Enable RLS
ALTER TABLE public.message_views ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own message views" 
ON public.message_views 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own message views" 
ON public.message_views 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_message_views_message_id ON public.message_views(message_id);
CREATE INDEX idx_message_views_user_id ON public.message_views(user_id);

-- Add is_temporary column to messages table
ALTER TABLE public.messages 
ADD COLUMN is_temporary BOOLEAN DEFAULT false;

-- Add is_temporary column to direct_messages table  
ALTER TABLE public.direct_messages
ADD COLUMN is_temporary BOOLEAN DEFAULT false;