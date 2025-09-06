
import { supabase } from "@/integrations/supabase/client";
import { Message, MessageType } from "@/components/chat/types";

// Interface for sending message parameters
interface SendMessageParams {
  content: string;
  type: MessageType;
  room_id: string;
  file_url?: string;
  reply_to?: string;
}

// Fetch messages from a specific room
export const fetchMessages = async (roomId: string): Promise<Message[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        id,
        content,
        created_at,
        user_id,
        file_url,
        type,
        reply_to,
        profile_data
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
      throw new Error(error.message);
    }

    if (!data) return [];

    // Transform the database records into Message objects
    const messages: Message[] = await Promise.all(
      data.map(async (message) => {
        // Get profile data for the sender
        let profileData = message.profile_data;
        
        // If no profile data is stored with the message, try to fetch it
        if (!profileData) {
          const { data: profileResult } = await supabase
            .from('profiles')
            .select('id, user_id, username, avatar_url, full_name')
            .eq('user_id', message.user_id)
            .single();
          
          profileData = profileResult;
        }

        // Handle reply_to messages
        let replyTo: Message['replyTo'] = undefined;
        if (message.reply_to) {
          const { data: replyData } = await supabase
            .from('messages')
            .select(`
              id,
              content,
              created_at,
              user_id,
              file_url,
              type,
              profile_data
            `)
            .eq('id', message.reply_to)
            .single();

          if (replyData) {
            // Get profile data for the reply sender
            let replyProfileData = replyData.profile_data;
            
            if (!replyProfileData) {
              const { data: replyProfileResult } = await supabase
                .from('profiles')
                .select('id, user_id, username, avatar_url, full_name')
                .eq('user_id', replyData.user_id)
                .single();
              
              replyProfileData = replyProfileResult;
            }

            replyTo = {
              id: replyData.id,
              content: replyData.content || '',
              sender: replyData.user_id,
              timestamp: replyData.created_at,
              type: replyData.type as MessageType,
              profile: replyProfileData ? {
                id: replyProfileData.id || '',
                name: replyProfileData.full_name || '',
                avatar: replyProfileData.avatar_url || '',
                isCouple: false,
                partnerAvatar: ''
              } : undefined
            };
          }
        }

        return {
          id: message.id,
          content: message.content || '',
          sender: message.user_id,
          timestamp: message.created_at,
          type: message.type as MessageType,
          file_url: message.file_url || undefined,
          replyTo,
          profile: profileData ? {
            id: profileData.id || '',
            name: profileData.full_name || '',
            avatar: profileData.avatar_url || '',
            isCouple: false,
            partnerAvatar: ''
          } : undefined
        };
      })
    );

    return messages;
  } catch (error) {
    console.error("Error in fetchMessages:", error);
    throw error;
  }
};

// Send a new message
export const sendMessage = async (params: SendMessageParams): Promise<Message> => {
  try {
    // Get current user profile to attach to message
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }
    
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('id, user_id, username, avatar_url, full_name')
      .eq('user_id', user.id)
      .single();
    
    // Prepare the message data
    const messageData = {
      content: params.content,
      user_id: user.id,
      room_id: params.room_id,
      group_id: 'public', // Required field in the database schema
      type: params.type,
      file_url: params.file_url || null,
      profile_data: userProfile || null,
      reply_to: params.reply_to || null
    };
    
    // Insert the message
    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select()
      .single();
    
    if (error) {
      console.error("Error sending message:", error);
      throw new Error(error.message);
    }
    
    if (!data) {
      throw new Error("Failed to create message");
    }
    
    // Return the new message in the expected format
    return {
      id: data.id,
      content: data.content || '',
      sender: data.user_id,
      timestamp: data.created_at,
      type: data.type as MessageType,
      file_url: data.file_url || undefined,
      profile: userProfile ? {
        id: userProfile.id || '',
        name: userProfile.full_name || '',
        avatar: userProfile.avatar_url || '',
        isCouple: false,
        partnerAvatar: ''
      } : undefined
    };
  } catch (error) {
    console.error("Error in sendMessage:", error);
    throw error;
  }
};
