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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      content_items: {
        Row: {
          content_type: string
          content_url: string
          created_at: string
          creator_id: string | null
          description: string | null
          id: string
          is_preview: boolean | null
          title: string
        }
        Insert: {
          content_type: string
          content_url: string
          created_at?: string
          creator_id?: string | null
          description?: string | null
          id?: string
          is_preview?: boolean | null
          title: string
        }
        Update: {
          content_type?: string
          content_url?: string
          created_at?: string
          creator_id?: string | null
          description?: string | null
          id?: string
          is_preview?: boolean | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_items_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_purchases: {
        Row: {
          amount_cents: number
          app_share_cents: number
          buyer_id: string | null
          completed_at: string | null
          content_id: string | null
          created_at: string
          creator_id: string | null
          creator_share_cents: number
          id: string
          payment_id: string | null
          status: string | null
        }
        Insert: {
          amount_cents: number
          app_share_cents: number
          buyer_id?: string | null
          completed_at?: string | null
          content_id?: string | null
          created_at?: string
          creator_id?: string | null
          creator_share_cents: number
          id?: string
          payment_id?: string | null
          status?: string | null
        }
        Update: {
          amount_cents?: number
          app_share_cents?: number
          buyer_id?: string | null
          completed_at?: string | null
          content_id?: string | null
          created_at?: string
          creator_id?: string | null
          creator_share_cents?: number
          id?: string
          payment_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_purchases_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_purchases_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
        ]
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
      creator_profiles: {
        Row: {
          bio: string | null
          created_at: string
          display_name: string
          id: string
          instagram_url: string | null
          is_active: boolean | null
          onlyfans_url: string | null
          preview_image_url: string | null
          preview_video_url: string | null
          price_cents: number
          privacy_url: string | null
          rating: number | null
          telegram_url: string | null
          total_sales: number | null
          updated_at: string
          user_id: string | null
          username: string
          xvideos_url: string | null
        }
        Insert: {
          bio?: string | null
          created_at?: string
          display_name: string
          id?: string
          instagram_url?: string | null
          is_active?: boolean | null
          onlyfans_url?: string | null
          preview_image_url?: string | null
          preview_video_url?: string | null
          price_cents?: number
          privacy_url?: string | null
          rating?: number | null
          telegram_url?: string | null
          total_sales?: number | null
          updated_at?: string
          user_id?: string | null
          username: string
          xvideos_url?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_name?: string
          id?: string
          instagram_url?: string | null
          is_active?: boolean | null
          onlyfans_url?: string | null
          preview_image_url?: string | null
          preview_video_url?: string | null
          price_cents?: number
          privacy_url?: string | null
          rating?: number | null
          telegram_url?: string | null
          total_sales?: number | null
          updated_at?: string
          user_id?: string | null
          username?: string
          xvideos_url?: string | null
        }
        Relationships: []
      }
      creator_withdrawals: {
        Row: {
          amount_cents: number
          banking_info_id: string | null
          created_at: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_cents: number
          banking_info_id?: string | null
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          banking_info_id?: string | null
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_withdrawals_banking_info_id_fkey"
            columns: ["banking_info_id"]
            isOneToOne: false
            referencedRelation: "secure_banking_info"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_messages: {
        Row: {
          content: string | null
          created_at: string
          delivery_status: string | null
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
        Insert: {
          content?: string | null
          created_at?: string
          delivery_status?: string | null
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
          file_url: string | null
          group_id: string
          id: string
          message_type: string
          profile_data: Json | null
          reply_to: string | null
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          delivery_status?: string | null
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
      message_views: {
        Row: {
          id: string
          message_id: string
          user_id: string
          viewed_at: string
        }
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
        Insert: {
          background_image?: string | null
          content?: string | null
          created_at?: string
          delivery_status?: string | null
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
      posts: {
        Row: {
          content: string
          created_at: string
          id: string
          image_url: string | null
          user_id: string | null
        }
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
      profile_ratings: {
        Row: {
          created_at: string | null
          id: string
          profile_id: string
          rater_id: string
          rating: number
        }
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
      profiles: {
        Row: {
          age: number
          availability_status: string | null
          avatar_url: string | null
          average_rating: number | null
          bio: string | null
          city: string
          contact_info: Json | null
          created_at: string
          creator_profile_id: string | null
          full_name: string
          id: string
          interests: string[] | null
          is_couple: boolean | null
          marital_status: string
          paid_at: string | null
          partner_age: number | null
          partner_avatar_url: string | null
          partner_name: string | null
          payment_due_date: string | null
          payment_status: string | null
          phone: string | null
          privacy_settings: Json
          rating_count: number | null
          rating_sum: number | null
          referral_code: string | null
          referrals: number | null
          referred_by: string | null
          state: string
          updated_at: string
          user_id: string | null
          username: string | null
        }
        Insert: {
          age: number
          availability_status?: string | null
          avatar_url?: string | null
          average_rating?: number | null
          bio?: string | null
          city: string
          contact_info?: Json | null
          created_at?: string
          creator_profile_id?: string | null
          full_name: string
          id?: string
          interests?: string[] | null
          is_couple?: boolean | null
          marital_status: string
          paid_at?: string | null
          partner_age?: number | null
          partner_avatar_url?: string | null
          partner_name?: string | null
          payment_due_date?: string | null
          payment_status?: string | null
          phone?: string | null
          privacy_settings?: Json
          rating_count?: number | null
          rating_sum?: number | null
          referral_code?: string | null
          referrals?: number | null
          referred_by?: string | null
          state: string
          updated_at?: string
          user_id?: string | null
          username?: string | null
        }
        Update: {
          age?: number
          availability_status?: string | null
          avatar_url?: string | null
          average_rating?: number | null
          bio?: string | null
          city?: string
          contact_info?: Json | null
          created_at?: string
          creator_profile_id?: string | null
          full_name?: string
          id?: string
          interests?: string[] | null
          is_couple?: boolean | null
          marital_status?: string
          paid_at?: string | null
          partner_age?: number | null
          partner_avatar_url?: string | null
          partner_name?: string | null
          payment_due_date?: string | null
          payment_status?: string | null
          phone?: string | null
          privacy_settings?: Json
          rating_count?: number | null
          rating_sum?: number | null
          referral_code?: string | null
          referrals?: number | null
          referred_by?: string | null
          state?: string
          updated_at?: string
          user_id?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_creator_profile_id_fkey"
            columns: ["creator_profile_id"]
            isOneToOne: false
            referencedRelation: "creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_commissions: {
        Row: {
          amount_cents: number
          created_at: string | null
          credited_at: string | null
          id: string
          original_amount_cents: number
          payment_id: string | null
          referred_user_id: string
          referrer_id: string
          status: string
          updated_at: string | null
        }
        Insert: {
          amount_cents: number
          created_at?: string | null
          credited_at?: string | null
          id?: string
          original_amount_cents: number
          payment_id?: string | null
          referred_user_id: string
          referrer_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          credited_at?: string | null
          id?: string
          original_amount_cents?: number
          payment_id?: string | null
          referred_user_id?: string
          referrer_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_commissions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "premium_subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_commissions_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_commissions_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
      secure_banking_info: {
        Row: {
          account_holder_document_encrypted: string
          account_holder_name_encrypted: string
          account_number_encrypted: string
          account_type_encrypted: string
          agency_encrypted: string
          bank_name_encrypted: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          account_holder_document_encrypted: string
          account_holder_name_encrypted: string
          account_number_encrypted: string
          account_type_encrypted: string
          agency_encrypted: string
          bank_name_encrypted: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_holder_document_encrypted?: string
          account_holder_name_encrypted?: string
          account_number_encrypted?: string
          account_type_encrypted?: string
          agency_encrypted?: string
          bank_name_encrypted?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      security_audit_log: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: unknown | null
          resource_id: string | null
          resource_type: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: unknown | null
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown | null
          resource_id?: string | null
          resource_type?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_biometric_settings: {
        Row: {
          biometric_enabled: boolean
          created_at: string
          data_encrypted: boolean | null
          face_data: string | null
          fingerprint_data: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          biometric_enabled?: boolean
          created_at?: string
          data_encrypted?: boolean | null
          face_data?: string | null
          fingerprint_data?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          biometric_enabled?: boolean
          created_at?: string
          data_encrypted?: boolean | null
          face_data?: string | null
          fingerprint_data?: string | null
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_group: {
        Args: { group_uuid: string; user_uuid: string }
        Returns: boolean
      }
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
      decrypt_banking_field: {
        Args: { encrypted_data: string; encryption_key: string }
        Returns: string
      }
      delete_old_messages: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      encrypt_banking_field: {
        Args: { encryption_key: string; plain_text: string }
        Returns: string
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
      increment_balance: {
        Args: { p_amount: number; p_user_id: string }
        Returns: number
      }
      is_group_admin: {
        Args: { group_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { group_uuid: string; user_uuid: string }
        Returns: boolean
      }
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
      set_user_offline: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_user_online_status: {
        Args: { status: string }
        Returns: undefined
      }
      user_group_count: {
        Args: { _user_id: string }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
