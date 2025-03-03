
// This is a mock file to fix the type errors
export interface Message {
  id: string;
  content: string;
  sender_id: string;
  receiver_id?: string;
  room_id?: string;
  created_at: string;
  updated_at?: string;
  type?: 'text' | 'image' | 'audio';
  metadata?: any;
}

export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  created_at: string;
}
