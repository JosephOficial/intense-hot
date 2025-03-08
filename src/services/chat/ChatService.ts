
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { safeGet } from "@/utils/supabaseHelpers";

interface FetchMessagesParams {
  roomId: string;
}

export const fetchMessages = async ({ roomId }: FetchMessagesParams) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        id,
        content,
        user_id,
        created_at,
        type,
        file_url,
        reply_to,
        profile_data
      `)
      .eq('room_id', roomId)
      .order('created_at');

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return data.map(msg => {
      // Handle reply to if it exists
      let replyTo = null;
      if (msg.reply_to) {
        try {
          // Check if reply_to is a string that can be parsed as JSON
          if (typeof msg.reply_to === 'string' && msg.reply_to.startsWith('{')) {
            const parsedReply = JSON.parse(msg.reply_to);
            replyTo = {
              id: safeGet(parsedReply, 'id', ''),
              content: safeGet(parsedReply, 'content', ''),
              sender: safeGet(parsedReply, 'sender', ''),
              timestamp: safeGet(parsedReply, 'timestamp', ''),
              type: safeGet(parsedReply, 'type', 'text'),
              profile: {
                full_name: safeGet(parsedReply, 'profile.full_name', ''),
                avatar_url: safeGet(parsedReply, 'profile.avatar_url', ''),
                id: safeGet(parsedReply, 'profile.id', ''),
                is_couple: safeGet(parsedReply, 'profile.is_couple', false),
                partner_avatar_url: safeGet(parsedReply, 'profile.partner_avatar_url', '')
              }
            };
          }
        } catch (e) {
          console.error('Error parsing reply_to:', e);
        }
      }

      // Parse profile data
      let profile = null;
      if (msg.profile_data) {
        try {
          if (typeof msg.profile_data === 'object') {
            profile = {
              id: safeGet(msg.profile_data, 'id', ''),
              full_name: safeGet(msg.profile_data, 'full_name', ''),
              avatar_url: safeGet(msg.profile_data, 'avatar_url', ''),
              is_couple: safeGet(msg.profile_data, 'is_couple', false),
              partner_avatar_url: safeGet(msg.profile_data, 'partner_avatar_url', '')
            };
          }
        } catch (e) {
          console.error('Error parsing profile data:', e);
        }
      }

      // Build message object
      return {
        id: safeGet(msg, 'id', ''),
        content: safeGet(msg, 'content', ''),
        sender: safeGet(msg, 'user_id', ''),
        timestamp: safeGet(msg, 'created_at', ''),
        type: safeGet(msg, 'type', 'text') as Message['type'],
        fileUrl: safeGet(msg, 'file_url', ''),
        profile,
        replyTo
      } as Message;
    });
  } catch (error) {
    console.error('Error in fetchMessages:', error);
    return [];
  }
};

interface SendMessageParams {
  message: Omit<Message, 'id' | 'timestamp'>;
  roomId: string;
}

export const sendMessage = async ({ message, roomId }: SendMessageParams) => {
  try {
    // Prepare profile data for storage
    let profileData = null;
    if (message.profile) {
      profileData = {
        id: message.profile.id || '',
        full_name: message.profile.full_name || '',
        avatar_url: message.profile.avatar_url || '',
        is_couple: message.profile.is_couple || false,
        partner_avatar_url: message.profile.partner_avatar_url || ''
      };
    }

    // Prepare reply data for storage if it exists
    let replyToData = null;
    if (message.replyTo) {
      replyToData = JSON.stringify(message.replyTo);
    }

    // Insert message
    const { data, error } = await supabase
      .from('messages')
      .insert({
        content: message.content,
        user_id: message.sender,
        room_id: roomId,
        type: message.type,
        file_url: message.fileUrl || '',
        profile_data: profileData,
        reply_to: replyToData
      })
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error);
      throw error;
    }

    // Parse the returned message to match our Message type
    return {
      id: data.id,
      content: data.content,
      sender: data.user_id,
      timestamp: data.created_at,
      type: data.type as Message['type'],
      fileUrl: data.file_url || '',
      profile: profileData,
      replyTo: replyToData ? JSON.parse(replyToData) : null
    } as Message;
  } catch (error) {
    console.error('Error in sendMessage:', error);
    throw error;
  }
};
