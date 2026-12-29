export type MessageType = "text" | "image" | "audio" | "emoji" | "gif" | "video" | "temporary_image" | "temporary_video" | "premium_emoticon" | "custom_sticker" | "msn_emoticon" | "gallery_access" | "couple_presentation";

export interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: MessageType;
  profile?: {
    id?: string;
    user_id?: string;
    username?: string;
    avatar_url?: string;
    full_name?: string;
  };
  replyTo?: Message;
  file_url?: string;
  is_temporary?: boolean;
  /** Pimentas usadas para destacar a mensagem na sala. */
  highlightPeppers?: number | null;
  viewed_by?: string[];
  delivery_status?: 'sent' | 'delivered' | 'read';
}

export interface ChatUser {
  id: string;
  username: string;
  avatar_url: string | null;
  full_name: string;
  online?: boolean;
  last_active?: string;
}

export interface ChatGroup {
  id: string;
  name: string;
  image_url: string | null;
  members: ChatUser[];
  last_message?: {
    content: string;
    timestamp: string;
    sender: string;
  };
}

export interface DirectConversation {
  id: string;
  user: ChatUser;
  unread_count: number;
  last_message?: {
    content: string;
    timestamp: string;
    sender: string;
  };
}
