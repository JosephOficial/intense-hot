export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio" | "emoji";
  profile?: {
    username: string;
    avatar_url: string;
    full_name: string;
  };
  replyTo?: string | null;
}