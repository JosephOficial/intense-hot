export interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  full_name: string;
  avatar_url: string | null;
  age: number;
  city: string | null;
  state: string | null;
  is_couple: boolean;
  partner_name: string | null;
  partner_age: number | null;
  partner_avatar_url: string | null;
  is_premium?: boolean;
  average_rating?: number;
  marital_status: string;
  created_at: string;
}

export interface Photo {
  id: string;
  photo_url: string;
  profile_id: string;
  created_at: string;
  caption?: string | null;
}