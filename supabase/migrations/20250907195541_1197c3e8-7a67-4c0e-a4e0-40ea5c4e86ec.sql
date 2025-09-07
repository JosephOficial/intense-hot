-- Add content_id to content_purchases table
ALTER TABLE public.content_purchases 
ADD COLUMN content_id uuid REFERENCES public.content_items(id);

-- Create index for better performance
CREATE INDEX idx_content_purchases_content_id ON public.content_purchases(content_id);
CREATE INDEX idx_content_purchases_buyer_creator ON public.content_purchases(buyer_id, creator_id);

-- Update the trigger to work with individual content purchases
CREATE OR REPLACE FUNCTION public.update_creator_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Update total sales count when a purchase is completed
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    UPDATE public.creator_profiles 
    SET total_sales = total_sales + 1,
        updated_at = now()
    WHERE id = NEW.creator_id;
  END IF;
  
  RETURN NEW;
END;
$function$;