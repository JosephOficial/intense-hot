export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "emoji";
  profile?: {
    id: string;
    username: string | null;
    avatar_url: string | null;
    full_name: string | null;
  };
  replyTo?: string | null;
}