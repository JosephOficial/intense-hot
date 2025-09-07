-- Add some sample creator profiles with better data
INSERT INTO public.creator_profiles (
  user_id, username, display_name, preview_image_url, price_cents, bio,
  onlyfans_url, instagram_url, total_sales, rating
) VALUES 
(
  (SELECT id FROM auth.users LIMIT 1 OFFSET 0),
  'loiradocorno', 'Loiradocorno', 
  '/lovable-uploads/b0cd286a-0c36-4484-a734-c6c94604493a.png', 
  1500, 'Conteúdo exclusivo e sensual 🔥 Fotos e vídeos premium',
  'https://onlyfans.com/loiradocorno', 'https://instagram.com/loiradocorno',
  247, 4.8
),
(
  (SELECT id FROM auth.users LIMIT 1 OFFSET 0),
  'reed', 'Reed', 
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400', 
  2000, 'Fotos e vídeos premium ✨ Conteúdo exclusivo diário',
  'https://onlyfans.com/reed', 'https://instagram.com/reed',
  189, 4.9
),
(
  (SELECT id FROM auth.users LIMIT 1 OFFSET 0),
  'ketlin_grois', 'Ketlin', 
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400', 
  1200, 'Modelo exclusiva 💋 Conteúdo sensual e elegante',
  'https://privacy.com/ketlin', 'https://instagram.com/ketlin',
  156, 4.7
),
(
  (SELECT id FROM auth.users LIMIT 1 OFFSET 0),
  'gabylopez', 'GABY LOPEZ', 
  'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400', 
  1800, 'Latina sensual 🌶️ Fotos e vídeos exclusivos',
  'https://onlyfans.com/gabylopez', 'https://telegram.me/gabylopez',
  203, 4.6
)
ON CONFLICT (username) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  preview_image_url = EXCLUDED.preview_image_url,
  price_cents = EXCLUDED.price_cents,
  bio = EXCLUDED.bio,
  total_sales = EXCLUDED.total_sales,
  rating = EXCLUDED.rating,
  updated_at = now();