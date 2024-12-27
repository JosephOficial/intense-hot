export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "emoji";
  profile?: {
    id?: string;
    user_id?: string;
    username?: string | null;
    avatar_url?: string | null;
    full_name?: string | null;
    is_couple?: boolean;
    partner_name?: string | null;
    partner_avatar_url?: string | null;
  } | null;
  replyTo?: string | null;
}