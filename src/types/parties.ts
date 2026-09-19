export type PartyMediaType = "image" | "video";

export interface PartyEventMedia {
  id: string;
  event_id: string;
  media_type: PartyMediaType;
  media_url: string;
  position: number;
}

export interface PartyEventNotice {
  id: string;
  event_id: string;
  content: string;
  created_at: string;
}

export interface PartyParticipant {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
}

export interface PartyEvent {
  id: string;
  admin_id: string;
  title: string;
  address: string;
  event_date: string;
  event_time: string;
  description: string | null;
  audio_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  media: PartyEventMedia[];
  notices: PartyEventNotice[];
  participants: PartyParticipant[];
  participant_count: number;
  is_participating: boolean;
}
