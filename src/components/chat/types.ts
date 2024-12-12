export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "emoji";
  profile?: {
    id: string;
    user_id: string;
    username: string | null;
    avatar_url: string | null;
    full_name: string | null;
    is_couple: boolean;
    partner_name: string | null;
    partner_avatar_url: string | null;
  };
  replyTo?: string | null;
  metadata?: {
    group_name?: string;
    [key: string]: any;
  };
}

export interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string | null;
  created_at: string;
  profile_data: {
    full_name: string;
    avatar_url: string;
  };
  read_at: string | null;
}