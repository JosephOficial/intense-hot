export interface Profile {
  id: string;
  user_id: string | null;
  username: string | null;
  full_name: string;
  avatar_url: string | null;
  age: number;
  city: string;
  state: string;
  is_couple: boolean | null;
  partner_name: string | null;
  partner_avatar_url: string | null;
  is_premium?: boolean;
  average_rating?: number;
  marital_status: string;
  created_at: string;
  bio: string | null;
  contact_info: {
    email?: string;
    phone?: string;
    social?: {
      instagram?: string;
      twitter?: string;
      facebook?: string;
    };
  } | null;
  interests: string[] | null;
  availability_status: string | null;
  privacy_settings: {
    bio: 'public' | 'private';
    contact: 'public' | 'private';
    interests: 'public' | 'private';
  } | null;
}

export interface Photo {
  id: string;
  photo_url: string;
  profile_id: string;
  created_at: string;
  caption?: string | null;
}