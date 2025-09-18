-- Add delivery status to messages tables
ALTER TABLE public.messages 
ADD COLUMN delivery_status TEXT DEFAULT 'sent' CHECK (delivery_status IN ('sent', 'delivered', 'read'));

ALTER TABLE public.direct_messages 
ADD COLUMN delivery_status TEXT DEFAULT 'sent' CHECK (delivery_status IN ('sent', 'delivered', 'read'));

ALTER TABLE public.group_messages 
ADD COLUMN delivery_status TEXT DEFAULT 'sent' CHECK (delivery_status IN ('sent', 'delivered', 'read'));