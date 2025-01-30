export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "emoji";
  profile: {
    id?: string | null;
    user_id?: string | null;
    username?: string | null;
    avatar_url?: string | null;
    full_name?: string | null;
    is_couple?: boolean | null;
    partner_name?: string | null;
    partner_avatar_url?: string | null;
    age?: number | null;
    city?: string | null;
    state?: string | null;
    created_at?: string | null;
    average_rating?: number | null;
    marital_status?: string | null;
  } | null;
  replyTo?: string | null;
}