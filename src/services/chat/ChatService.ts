
import { supabase } from "@/integrations/supabase/client";
import { Message, ChatUser, DirectConversation } from "@/components/chat/types";
import { safeGet, createSafeProfileObject } from "@/utils/supabaseHelpers";

class ChatService {
  // Fetch messages for a direct chat between users
  async getDirectMessages(currentUserId: string, otherUserId: string): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .select(`
          *,
          sender_profile:profiles!sender_id(*)
        `)
        .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId})`)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching direct messages:', error);
        return [];
      }

      return (data || []).map((msg: any) => ({
        id: safeGet(msg, 'id', ''),
        content: safeGet(msg, 'content', ''),
        sender: safeGet(msg, 'sender_id', ''),
        timestamp: safeGet(msg, 'created_at', new Date().toISOString()),
        type: safeGet(msg, 'type', 'text') as Message['type'],
        file_url: safeGet(msg, 'file_url', ''),
        profile: createSafeProfileObject(safeGet(msg, 'sender_profile', null))
      }));
    } catch (error) {
      console.error('Error in getDirectMessages:', error);
      return [];
    }
  }

  // Send a direct message between users
  async sendDirectMessage(message: {
    sender_id: string;
    receiver_id: string;
    content: string;
    type: string;
    file_url?: string;
  }): Promise<{ success: boolean; message?: Message; error?: any }> {
    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .insert({
          sender_id: message.sender_id,
          receiver_id: message.receiver_id,
          content: message.content,
          type: message.type || 'text',
          file_url: message.file_url || null,
          created_at: new Date().toISOString()
        })
        .select(`
          *,
          sender_profile:profiles!sender_id(*)
        `)
        .single();

      if (error) {
        console.error('Error sending direct message:', error);
        return { success: false, error };
      }

      const sentMessage: Message = {
        id: safeGet(data, 'id', ''),
        content: safeGet(data, 'content', ''),
        sender: safeGet(data, 'sender_id', ''),
        timestamp: safeGet(data, 'created_at', new Date().toISOString()),
        type: safeGet(data, 'type', 'text') as Message['type'],
        file_url: safeGet(data, 'file_url', ''),
        profile: createSafeProfileObject(safeGet(data, 'sender_profile', null))
      };

      return { success: true, message: sentMessage };
    } catch (error) {
      console.error('Error in sendDirectMessage:', error);
      return { success: false, error };
    }
  }

  // Get a list of all users with direct conversations
  async getDirectConversations(userId: string): Promise<DirectConversation[]> {
    try {
      // This is a simplified version - in a real app you would need a more complex query
      // to fetch only conversations that have messages
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('user_id', userId);

      if (error) {
        console.error('Error fetching conversations:', error);
        return [];
      }

      return (data || []).map((profile: any) => ({
        id: safeGet(profile, 'user_id', ''),
        user: {
          id: safeGet(profile, 'user_id', ''),
          username: safeGet(profile, 'username', ''),
          avatar_url: safeGet(profile, 'avatar_url', null),
          full_name: safeGet(profile, 'full_name', ''),
        },
        unread_count: 0, // This would need to be calculated from actual message data
      }));
    } catch (error) {
      console.error('Error in getDirectConversations:', error);
      return [];
    }
  }

  // Subscribe to new direct messages
  subscribeToDirectMessages(
    currentUserId: string,
    otherUserId: string,
    callback: (message: Message) => void
  ) {
    const channel = supabase
      .channel(`direct-messages-${currentUserId}-${otherUserId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(and(sender_id=eq.${currentUserId},receiver_id=eq.${otherUserId}),and(sender_id=eq.${otherUserId},receiver_id=eq.${currentUserId}))`,
        },
        async (payload) => {
          // Fetch the sender's profile
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', payload.new.sender_id)
            .single();

          const message: Message = {
            id: payload.new.id,
            content: payload.new.content,
            sender: payload.new.sender_id,
            timestamp: payload.new.created_at,
            type: (payload.new.type || 'text') as Message['type'],
            file_url: payload.new.file_url,
            profile: createSafeProfileObject(profileData)
          };

          callback(message);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}

export const chatService = new ChatService();
