-- Create creator profiles table for content sellers
CREATE TABLE public.creator_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  preview_image_url TEXT,
  preview_video_url TEXT,
  price_cents INTEGER NOT NULL DEFAULT 700, -- R$7.00 in cents
  bio TEXT,
  is_active BOOLEAN DEFAULT true,
  total_sales INTEGER DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0.0,
  onlyfans_url TEXT,
  privacy_url TEXT,
  xvideos_url TEXT,
  instagram_url TEXT,
  telegram_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create content items table
CREATE TABLE public.content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  content_url TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('image', 'video')),
  is_preview BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create purchases table
CREATE TABLE public.content_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
  amount_cents INTEGER NOT NULL,
  creator_share_cents INTEGER NOT NULL, -- 60% of amount
  app_share_cents INTEGER NOT NULL, -- 40% of amount
  payment_id TEXT, -- PIX payment reference
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_purchases ENABLE ROW LEVEL SECURITY;

-- RLS Policies for creator_profiles
CREATE POLICY "Creator profiles are viewable by everyone" 
ON public.creator_profiles FOR SELECT 
USING (is_active = true);

CREATE POLICY "Users can create their own creator profile" 
ON public.creator_profiles FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own creator profile" 
ON public.creator_profiles FOR UPDATE 
USING (auth.uid() = user_id);

-- RLS Policies for content_items
CREATE POLICY "Preview content is viewable by everyone" 
ON public.content_items FOR SELECT 
USING (is_preview = true);

CREATE POLICY "Purchased content is viewable by buyers" 
ON public.content_items FOR SELECT 
USING (
  is_preview = false AND 
  EXISTS (
    SELECT 1 FROM public.content_purchases 
    WHERE creator_id = content_items.creator_id 
    AND buyer_id = auth.uid() 
    AND status = 'completed'
  )
);

CREATE POLICY "Creators can view their own content" 
ON public.content_items FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.creator_profiles 
    WHERE id = content_items.creator_id 
    AND user_id = auth.uid()
  )
);

CREATE POLICY "Creators can manage their own content" 
ON public.content_items FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.creator_profiles 
    WHERE id = content_items.creator_id 
    AND user_id = auth.uid()
  )
);

-- RLS Policies for content_purchases
CREATE POLICY "Users can view their own purchases" 
ON public.content_purchases FOR SELECT 
USING (buyer_id = auth.uid());

CREATE POLICY "Creators can view their sales" 
ON public.content_purchases FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.creator_profiles 
    WHERE id = content_purchases.creator_id 
    AND user_id = auth.uid()
  )
);

CREATE POLICY "Users can create purchases" 
ON public.content_purchases FOR INSERT 
WITH CHECK (buyer_id = auth.uid());

-- Create function to update creator profile stats
CREATE OR REPLACE FUNCTION public.update_creator_stats()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for updating creator stats
CREATE TRIGGER update_creator_stats_trigger
  AFTER UPDATE ON public.content_purchases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_creator_stats();

-- Create trigger for updated_at
CREATE TRIGGER update_creator_profiles_updated_at
  BEFORE UPDATE ON public.creator_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some sample creator profiles for testing
INSERT INTO public.creator_profiles (
  user_id, username, display_name, preview_image_url, price_cents, bio,
  onlyfans_url, instagram_url
) VALUES 
(
  (SELECT id FROM auth.users LIMIT 1),
  'loiradocorno', 'Loiradocorno', 
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400', 
  1500, 'Conteúdo exclusivo e sensual 🔥',
  'https://onlyfans.com/loiradocorno', 'https://instagram.com/loiradocorno'
),
(
  (SELECT id FROM auth.users LIMIT 1),
  'reed', 'Reed', 
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400', 
  2000, 'Fotos e vídeos premium ✨',
  'https://onlyfans.com/reed', 'https://instagram.com/reed'
);