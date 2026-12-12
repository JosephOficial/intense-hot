export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      admin_live_shows: {
        Row: {
          admin_id: string
          created_at: string
          ends_at: string | null
          id: string
          is_enabled: boolean
          media: NonNullable<Json>
          slide_seconds: number
          starts_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string
          ends_at?: string | null
          id?: string
          is_enabled?: boolean
          media?: NonNullable<Json>
          slide_seconds?: number
          starts_at?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          is_enabled?: boolean
          media?: NonNullable<Json>
          slide_seconds?: number
          starts_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      archived_conversations: {
        Row: {
          created_at: string
          id: string
          other_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          other_user_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          other_user_id?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_balances: {
        Row: {
          available_balance_cents: number
          created_at: string
          id: string
          pending_balance_cents: number
          total_earned_cents: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available_balance_cents?: number
          created_at?: string
          id?: string
          pending_balance_cents?: number
          total_earned_cents?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance_cents?: number
          created_at?: string
          id?: string
          pending_balance_cents?: number
          total_earned_cents?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      direct_message_settings: {
        Row: {
          countdown_enabled: boolean | null
          created_at: string | null
          duration_seconds: number | null
          id: string
          updated_at: string | null
          user1_id: string
          user2_id: string
        }
        ComputedFields: never
        Insert: {
          countdown_enabled?: boolean | null
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          updated_at?: string | null
          user1_id: string
          user2_id: string
        }
        Update: {
          countdown_enabled?: boolean | null
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          updated_at?: string | null
          user1_id?: string
          user2_id?: string
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          content: string | null
          created_at: string
          delivery_status: string | null
          edited_at: string | null
          file_url: string | null
          group_image_url: string | null
          group_name: string | null
          id: string
          is_group: boolean | null
          is_temporary: boolean | null
          last_message: string | null
          last_message_time: string | null
          profile_data: Json | null
          read_at: string | null
          receiver_id: string
          sender_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          delivery_status?: string | null
          edited_at?: string | null
          file_url?: string | null
          group_image_url?: string | null
          group_name?: string | null
          id?: string
          is_group?: boolean | null
          is_temporary?: boolean | null
          last_message?: string | null
          last_message_time?: string | null
          profile_data?: Json | null
          read_at?: string | null
          receiver_id: string
          sender_id: string
          type: string
        }
        Update: {
          content?: string | null
          created_at?: string
          delivery_status?: string | null
          edited_at?: string | null
          file_url?: string | null
          group_image_url?: string | null
          group_name?: string | null
          id?: string
          is_group?: boolean | null
          is_temporary?: boolean | null
          last_message?: string | null
          last_message_time?: string | null
          profile_data?: Json | null
          read_at?: string | null
          receiver_id?: string
          sender_id?: string
          type?: string
        }
        Relationships: []
      }
      explorar: {
        Row: {
          created_at: string | null
          duration: number | null
          file_name: string
          file_size: number | null
          id: string
          thumbnail_url: string | null
          title: string | null
          updated_at: string | null
          video_url: string
          views: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          duration?: number | null
          file_name: string
          file_size?: number | null
          id?: string
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string | null
          video_url: string
          views?: number | null
        }
        Update: {
          created_at?: string | null
          duration?: number | null
          file_name?: string
          file_size?: number | null
          id?: string
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string | null
          video_url?: string
          views?: number | null
        }
        Relationships: []
      }
      friend_requests: {
        Row: {
          created_at: string
          id: string
          receiver_id: string
          rejected_at: string | null
          sender_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          receiver_id: string
          rejected_at?: string | null
          sender_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          receiver_id?: string
          rejected_at?: string | null
          sender_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      gallery_photos: {
        Row: {
          created_at: string
          id: string
          photo_url: string
          profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          photo_url: string
          profile_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          photo_url?: string
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_photos_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_join_requests: {
        Row: {
          created_at: string
          group_id: string
          id: string
          message: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          message?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          message?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_join_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "user_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "user_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          content: string | null
          created_at: string
          delivery_status: string | null
          edited_at: string | null
          file_url: string | null
          group_id: string
          id: string
          message_type: string
          profile_data: Json | null
          reply_to: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          delivery_status?: string | null
          edited_at?: string | null
          file_url?: string | null
          group_id: string
          id?: string
          message_type?: string
          profile_data?: Json | null
          reply_to?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          delivery_status?: string | null
          edited_at?: string | null
          file_url?: string | null
          group_id?: string
          id?: string
          message_type?: string
          profile_data?: Json | null
          reply_to?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "user_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_messages_reply_to_fkey"
            columns: ["reply_to"]
            isOneToOne: false
            referencedRelation: "group_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      group_notifications: {
        Row: {
          admin_id: string
          created_at: string
          group_id: string
          id: string
          message: string
          read_at: string | null
          request_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string
          group_id: string
          id?: string
          message: string
          read_at?: string | null
          request_id?: string | null
          type: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          group_id?: string
          id?: string
          message?: string
          read_at?: string | null
          request_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_notifications_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "user_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "group_join_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      iptv_sources: {
        Row: {
          channels_found: number | null
          created_at: string
          id: string
          label: string | null
          last_synced_at: string | null
          source_type: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          channels_found?: number | null
          created_at?: string
          id?: string
          label?: string | null
          last_synced_at?: string | null
          source_type?: string
          updated_at?: string
          url: string
        }
        Update: {
          channels_found?: number | null
          created_at?: string
          id?: string
          label?: string | null
          last_synced_at?: string | null
          source_type?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          scope: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          scope: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          scope?: string
          user_id?: string
        }
        Relationships: []
      }
      message_reports: {
        Row: {
          content_snapshot: string | null
          created_at: string
          id: string
          message_id: string
          reason: string | null
          reported_user_id: string | null
          reporter_id: string
          scope: string
          status: string
        }
        ComputedFields: never
        Insert: {
          content_snapshot?: string | null
          created_at?: string
          id?: string
          message_id: string
          reason?: string | null
          reported_user_id?: string | null
          reporter_id: string
          scope: string
          status?: string
        }
        Update: {
          content_snapshot?: string | null
          created_at?: string
          id?: string
          message_id?: string
          reason?: string | null
          reported_user_id?: string | null
          reporter_id?: string
          scope?: string
          status?: string
        }
        Relationships: []
      }
      message_views: {
        Row: {
          id: string
          message_id: string
          user_id: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          message_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          id?: string
          message_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          background_image: string | null
          content: string | null
          created_at: string
          delivery_status: string | null
          edited_at: string | null
          file_url: string | null
          group_id: string
          id: string
          is_temporary: boolean | null
          profile_data: Json | null
          reply_to: string | null
          room_id: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          background_image?: string | null
          content?: string | null
          created_at?: string
          delivery_status?: string | null
          edited_at?: string | null
          file_url?: string | null
          group_id: string
          id?: string
          is_temporary?: boolean | null
          profile_data?: Json | null
          reply_to?: string | null
          room_id: string
          type: string
          user_id: string
        }
        Update: {
          background_image?: string | null
          content?: string | null
          created_at?: string
          delivery_status?: string | null
          edited_at?: string | null
          file_url?: string | null
          group_id?: string
          id?: string
          is_temporary?: boolean | null
          profile_data?: Json | null
          reply_to?: string | null
          room_id?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_reply_to_fkey"
            columns: ["reply_to"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          facebook: string | null
          foto: string | null
          id: string
          instagram: string | null
          kwai: string | null
          nome: string
          ordem: number
          outras_redes: NonNullable<Json>
          tiktok: string | null
          updated_at: string
          x_twitter: string | null
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          facebook?: string | null
          foto?: string | null
          id?: string
          instagram?: string | null
          kwai?: string | null
          nome: string
          ordem?: number
          outras_redes?: NonNullable<Json>
          tiktok?: string | null
          updated_at?: string
          x_twitter?: string | null
          youtube?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          facebook?: string | null
          foto?: string | null
          id?: string
          instagram?: string | null
          kwai?: string | null
          nome?: string
          ordem?: number
          outras_redes?: NonNullable<Json>
          tiktok?: string | null
          updated_at?: string
          x_twitter?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      party_event_media: {
        Row: {
          created_at: string
          event_id: string
          id: string
          media_type: string
          media_url: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          media_type: string
          media_url: string
          position?: number
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          media_type?: string
          media_url?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "party_event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "party_events"
            referencedColumns: ["id"]
          },
        ]
      }
      party_event_notices: {
        Row: {
          admin_id: string
          content: string
          created_at: string
          event_id: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          content: string
          created_at?: string
          event_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          admin_id?: string
          content?: string
          created_at?: string
          event_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_event_notices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "party_events"
            referencedColumns: ["id"]
          },
        ]
      }
      party_event_participants: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_event_participants_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "party_events"
            referencedColumns: ["id"]
          },
        ]
      }
      party_events: {
        Row: {
          address: string
          admin_id: string
          audio_url: string | null
          created_at: string
          description: string | null
          event_date: string
          event_time: string
          id: string
          is_featured: boolean
          is_published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          admin_id: string
          audio_url?: string | null
          created_at?: string
          description?: string | null
          event_date: string
          event_time: string
          id?: string
          is_featured?: boolean
          is_published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          address?: string
          admin_id?: string
          audio_url?: string | null
          created_at?: string
          description?: string | null
          event_date?: string
          event_time?: string
          id?: string
          is_featured?: boolean
          is_published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      pepper_orders: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          package_id: string
          peppers: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          package_id: string
          peppers: number
          status?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          package_id?: string
          peppers?: number
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      pepper_wallets: {
        Row: {
          balance: number
          earned_total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          earned_total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          earned_total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          content: string
          created_at: string
          id: string
          image_url: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          user_id?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      premium_subscriptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          payment_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          payment_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          payment_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      private_gallery: {
        Row: {
          created_at: string
          file_type: string
          file_url: string
          id: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_type?: string
          file_url: string
          id?: string
          profile_id: string
        }
        Update: {
          created_at?: string
          file_type?: string
          file_url?: string
          id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_gallery_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      private_gallery_requests: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          requester_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_gallery_requests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_favorites: {
        Row: {
          created_at: string
          id: string
          profile_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          profile_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          profile_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_favorites_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_likes: {
        Row: {
          created_at: string
          id: string
          is_like: boolean
          profile_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_like: boolean
          profile_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_like?: boolean
          profile_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_likes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_ratings: {
        Row: {
          created_at: string | null
          id: string
          profile_id: string
          rater_id: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          profile_id: string
          rater_id: string
          rating: number
        }
        Update: {
          created_at?: string | null
          id?: string
          profile_id?: string
          rater_id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "profile_ratings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_visitors: {
        Row: {
          id: string
          profile_id: string
          visited_at: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          profile_id: string
          visited_at?: string
          visitor_id: string
        }
        Update: {
          id?: string
          profile_id?: string
          visited_at?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_visitors_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age: number
          availability_status: string | null
          avatar_url: string | null
          average_rating: number | null
          bio: string | null
          city: string
          conversation_background_url: string | null
          created_at: string
          full_name: string
          id: string
          in_ranking: boolean | null
          interests: string[] | null
          is_couple: boolean | null
          joined_ranking_at: string | null
          marital_status: string
          partner_age: number | null
          partner_avatar_url: string | null
          partner_name: string | null
          privacy_settings: NonNullable<Json>
          rating_count: number | null
          rating_sum: number | null
          referral_code: string | null
          referrals: number | null
          state: string
          updated_at: string
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          age: number
          availability_status?: string | null
          avatar_url?: string | null
          average_rating?: number | null
          bio?: string | null
          city: string
          conversation_background_url?: string | null
          created_at?: string
          full_name: string
          id?: string
          in_ranking?: boolean | null
          interests?: string[] | null
          is_couple?: boolean | null
          joined_ranking_at?: string | null
          marital_status: string
          partner_age?: number | null
          partner_avatar_url?: string | null
          partner_name?: string | null
          privacy_settings?: NonNullable<Json>
          rating_count?: number | null
          rating_sum?: number | null
          referral_code?: string | null
          referrals?: number | null
          state: string
          updated_at?: string
          user_id?: string | null
          username?: never
        }
        Update: {
          age?: number
          availability_status?: string | null
          avatar_url?: string | null
          average_rating?: number | null
          bio?: string | null
          city?: string
          conversation_background_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          in_ranking?: boolean | null
          interests?: string[] | null
          is_couple?: boolean | null
          joined_ranking_at?: string | null
          marital_status?: string
          partner_age?: number | null
          partner_avatar_url?: string | null
          partner_name?: string | null
          privacy_settings?: NonNullable<Json>
          rating_count?: number | null
          rating_sum?: number | null
          referral_code?: string | null
          referrals?: number | null
          state?: string
          updated_at?: string
          user_id?: string | null
          username?: never
        }
        Relationships: []
      }
      profiles_private: {
        Row: {
          contact_info: Json | null
          created_at: string
          paid_at: string | null
          payment_due_date: string | null
          payment_status: string | null
          phone: string | null
          referred_by: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_info?: Json | null
          created_at?: string
          paid_at?: string | null
          payment_due_date?: string | null
          payment_status?: string | null
          phone?: string | null
          referred_by?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_info?: Json | null
          created_at?: string
          paid_at?: string | null
          payment_due_date?: string | null
          payment_status?: string | null
          phone?: string | null
          referred_by?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      promoter_media: {
        Row: {
          created_at: string
          file_path: string
          id: string
          media_type: string
          preview_path: string
          price_peppers: number
          promoter_id: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          media_type: string
          preview_path: string
          price_peppers: number
          promoter_id: string
          title?: string | null
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          media_type?: string
          preview_path?: string
          price_peppers?: number
          promoter_id?: string
          title?: string | null
        }
        Relationships: []
      }
      promoter_media_purchases: {
        Row: {
          created_at: string
          media_id: string
          price_peppers: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          media_id: string
          price_peppers: number
          user_id: string
        }
        Update: {
          created_at?: string
          media_id?: string
          price_peppers?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promoter_media_purchases_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "promoter_media"
            referencedColumns: ["id"]
          },
        ]
      }
      promoter_permissions: {
        Row: {
          granted_at: string
          granted_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_by?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      room_countdowns: {
        Row: {
          created_at: string
          duration_seconds: number
          id: string
          is_active: boolean
          room_id: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number
          id?: string
          is_active?: boolean
          room_id: string
          started_at?: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number
          id?: string
          is_active?: boolean
          room_id?: string
          started_at?: string
        }
        Relationships: []
      }
      room_members: {
        Row: {
          id: string
          joined_at: string
          role: string
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string
          role?: string
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "user_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_notifications: {
        Row: {
          admin_id: string
          created_at: string
          id: string
          message: string
          read_at: string | null
          request_id: string | null
          room_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string
          id?: string
          message: string
          read_at?: string | null
          request_id?: string | null
          room_id: string
          type: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          id?: string
          message?: string
          read_at?: string | null
          request_id?: string | null
          room_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "room_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "room_notifications_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "user_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_requests: {
        Row: {
          created_at: string
          id: string
          message: string | null
          room_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          room_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          room_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_requests_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "user_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_visitors: {
        Row: {
          avatar_url: string | null
          full_name: string | null
          group_id: string
          id: string
          joined_at: string | null
          last_seen_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          full_name?: string | null
          group_id: string
          id?: string
          joined_at?: string | null
          last_seen_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          full_name?: string | null
          group_id?: string
          id?: string
          joined_at?: string | null
          last_seen_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: unknown
          resource_id: string | null
          resource_type: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      streamer_creator_plans: {
        Row: {
          creator_id: string
          monthly_peppers: number | null
          updated_at: string
          weekly_peppers: number | null
          yearly_peppers: number | null
        }
        ComputedFields: never
        Insert: {
          creator_id: string
          monthly_peppers?: number | null
          updated_at?: string
          weekly_peppers?: number | null
          yearly_peppers?: number | null
        }
        Update: {
          creator_id?: string
          monthly_peppers?: number | null
          updated_at?: string
          weekly_peppers?: number | null
          yearly_peppers?: number | null
        }
        Relationships: []
      }
      streamer_creator_subscriptions: {
        Row: {
          created_at: string
          creator_id: string
          expires_at: string
          id: string
          period: string
          price_peppers: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id: string
          expires_at: string
          id?: string
          period: string
          price_peppers: number
          user_id: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          expires_at?: string
          id?: string
          period?: string
          price_peppers?: number
          user_id?: string
        }
        Relationships: []
      }
      streamer_permissions: {
        Row: {
          can_publish: boolean
          granted_at: string
          granted_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_publish?: boolean
          granted_at?: string
          granted_by?: string | null
          user_id: string
        }
        Update: {
          can_publish?: boolean
          granted_at?: string
          granted_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      streamer_video_history: {
        Row: {
          completed: boolean
          last_watched_at: string
          progress_seconds: number
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          last_watched_at?: string
          progress_seconds?: number
          user_id: string
          video_id: string
        }
        Update: {
          completed?: boolean
          last_watched_at?: string
          progress_seconds?: number
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "streamer_video_history_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "streamer_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      streamer_video_likes: {
        Row: {
          created_at: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "streamer_video_likes_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "streamer_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      streamer_video_purchases: {
        Row: {
          amount_cents: number
          id: string
          paid_at: string | null
          payment_status: string
          purchased_at: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          id?: string
          paid_at?: string | null
          payment_status?: string
          purchased_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          amount_cents?: number
          id?: string
          paid_at?: string | null
          payment_status?: string
          purchased_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "streamer_video_purchases_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "streamer_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      streamer_video_saves: {
        Row: {
          created_at: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "streamer_video_saves_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "streamer_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      streamer_videos: {
        Row: {
          access_type: string
          category: string
          created_at: string
          creator_id: string
          description: string | null
          duration_seconds: number
          id: string
          is_featured: boolean
          likes_count: number
          price_cents: number
          published_at: string | null
          saves_count: number
          status: string
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_path: string
          views_count: number
        }
        ComputedFields: never
        Insert: {
          access_type?: string
          category?: string
          created_at?: string
          creator_id: string
          description?: string | null
          duration_seconds?: number
          id?: string
          is_featured?: boolean
          likes_count?: number
          price_cents?: number
          published_at?: string | null
          saves_count?: number
          status?: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_path: string
          views_count?: number
        }
        Update: {
          access_type?: string
          category?: string
          created_at?: string
          creator_id?: string
          description?: string | null
          duration_seconds?: number
          id?: string
          is_featured?: boolean
          likes_count?: number
          price_cents?: number
          published_at?: string | null
          saves_count?: number
          status?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_path?: string
          views_count?: number
        }
        Relationships: []
      }
      tv_user_data: {
        Row: {
          created_at: string
          custom_channels: Json | null
          favorites: Json | null
          history: Json | null
          id: string
          outdated_ids: Json | null
          quad_slots: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_channels?: Json | null
          favorites?: Json | null
          history?: Json | null
          id?: string
          outdated_ids?: Json | null
          quad_slots?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_channels?: Json | null
          favorites?: Json | null
          history?: Json | null
          id?: string
          outdated_ids?: Json | null
          quad_slots?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tv_viewers: {
        Row: {
          avatar_url: string | null
          channel_id: number | null
          created_at: string
          full_name: string | null
          id: string
          last_seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          channel_id?: number | null
          created_at?: string
          full_name?: string | null
          id?: string
          last_seen_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          channel_id?: number | null
          created_at?: string
          full_name?: string | null
          id?: string
          last_seen_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_biometric_settings: {
        Row: {
          biometric_enabled: boolean
          created_at: string
          data_encrypted: boolean | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          biometric_enabled?: boolean
          created_at?: string
          data_encrypted?: boolean | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          biometric_enabled?: boolean
          created_at?: string
          data_encrypted?: boolean | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_groups: {
        Row: {
          created_at: string
          creator_id: string
          description: string | null
          id: string
          image_url: string | null
          is_private: boolean
          max_members: number
          member_count: number
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_private?: boolean
          max_members?: number
          member_count?: number
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_private?: boolean
          max_members?: number
          member_count?: number
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_pins: {
        Row: {
          biometric_enabled: boolean | null
          created_at: string
          id: string
          pin_hash: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          biometric_enabled?: boolean | null
          created_at?: string
          id?: string
          pin_hash: string
          updated_at?: string
          user_id: string
        }
        Update: {
          biometric_enabled?: boolean | null
          created_at?: string
          id?: string
          pin_hash?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          line_color: string | null
          role: Database["public"]["Enums"]["app_role"]
          text_color: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          line_color?: string | null
          role: Database["public"]["Enums"]["app_role"]
          text_color?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          line_color?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          text_color?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_rooms: {
        Row: {
          created_at: string
          creator_id: string
          description: string | null
          id: string
          image_url: string | null
          max_members: number
          member_count: number
          name: string
          room_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          image_url?: string | null
          max_members?: number
          member_count?: number
          name: string
          room_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          image_url?: string | null
          max_members?: number
          member_count?: number
          name?: string
          room_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_shop_products: {
        Row: {
          created_at: string
          description: string | null
          id: string
          photo_url: string | null
          position: number
          price_cents: number
          shop_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          photo_url?: string | null
          position?: number
          price_cents?: number
          shop_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          photo_url?: string | null
          position?: number
          price_cents?: number
          shop_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_shop_products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "user_shops"
            referencedColumns: ["id"]
          },
        ]
      }
      user_shops: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          owner_id: string
          region: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          thumbnail_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          owner_id: string
          region: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
          region?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_stickers: {
        Row: {
          created_at: string | null
          id: string
          is_favorite: boolean | null
          sticker_name: string | null
          sticker_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_favorite?: boolean | null
          sticker_name?: string | null
          sticker_url: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_favorite?: boolean | null
          sticker_name?: string | null
          sticker_url?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      buy_creator_subscription: {
        Args: { _creator_id: string; _period: string }
        Returns: number
      }
      buy_pepper_package: { Args: { _package_id: string }; Returns: number }
      buy_promoter_media: { Args: { _media_id: string }; Returns: number }
      can_access_group: {
        Args: { group_uuid: string; user_uuid: string }
        Returns: boolean
      }
      can_publish_streamer: { Args: { _uid: string }; Returns: boolean }
      check_room_access: {
        Args: { room_uuid: string; user_uuid: string }
        Returns: boolean
      }
      create_user_group: {
        Args: {
          p_description?: string
          p_image_url?: string
          p_is_private?: boolean
          p_max_members?: number
          p_name: string
        }
        Returns: Json
      }
      delete_old_messages: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_next_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_app_user_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          online_users: number
          total_users: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_balance: {
        Args: { p_amount: number; p_user_id: string }
        Returns: number
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_group_admin: {
        Args: { group_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { group_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_promoter: { Args: { _uid: string }; Returns: boolean }
      is_room_admin: {
        Args: { room_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_room_member: {
        Args: { room_uuid: string; user_uuid: string }
        Returns: boolean
      }
      log_security_event: {
        Args: {
          p_action: string
          p_resource_id?: string
          p_resource_type?: string
        }
        Returns: undefined
      }
      promoter_can_view: { Args: { _media_id: string }; Returns: boolean }
      set_user_offline: { Args: Record<PropertyKey, never>; Returns: undefined }
      start_free_trial: { Args: Record<PropertyKey, never>; Returns: string }
      start_streamer_trial: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      streamer_can_preview: { Args: { _path: string }; Returns: boolean }
      streamer_can_watch: { Args: { _video_id: string }; Returns: boolean }
      streamer_has_subscription: { Args: { _uid: string }; Returns: boolean }
      streamer_register_view: {
        Args: { _video_id: string }
        Returns: undefined
      }
      streamer_request_purchase: {
        Args: { _video_id: string }
        Returns: string
      }
      update_user_online_status: {
        Args: { status: string }
        Returns: undefined
      }
      user_group_count: { Args: { _user_id: string }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
