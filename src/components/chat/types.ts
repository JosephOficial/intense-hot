export interface Profile {
  id?: string;
  user_id?: string;
  username?: string;
  avatar_url?: string;
  full_name?: string;
  is_couple?: boolean;
  partner_name?: string;
  partner_avatar_url?: string;
  age?: number;
  city?: string;
  state?: string;
  created_at?: string;
  average_rating?: number;
  marital_status?: string;
}

export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "emoji";
  profile: Profile;
  replyTo?: string | null;
}