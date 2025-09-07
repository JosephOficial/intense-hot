export interface CreatorProfile {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  preview_image_url?: string;
  preview_video_url?: string;
  price_cents: number;
  bio?: string;
  is_active: boolean;
  total_sales: number;
  rating: number;
  onlyfans_url?: string;
  privacy_url?: string;
  xvideos_url?: string;
  instagram_url?: string;
  telegram_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ContentItem {
  id: string;
  creator_id: string;
  title: string;
  description?: string;
  content_url: string;
  content_type: 'image' | 'video';
  is_preview: boolean;
  created_at: string;
}

export interface ContentPurchase {
  id: string;
  buyer_id: string;
  creator_id: string;
  amount_cents: number;
  creator_share_cents: number;
  app_share_cents: number;
  payment_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  created_at: string;
  completed_at?: string;
}