-- Remove constraint antigo que só permitia alguns tipos
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_type_check;

-- Adiciona constraint atualizado com todos os tipos usados no app
ALTER TABLE public.messages
ADD CONSTRAINT messages_type_check
CHECK (type = ANY (ARRAY[
  'text'::text,
  'image'::text,
  'audio'::text,
  'emoji'::text,
  'gif'::text,
  'video'::text,
  'temporary_image'::text,
  'temporary_video'::text,
  'premium_emoticon'::text,
  'custom_sticker'::text
]));