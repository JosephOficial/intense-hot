
import { supabase } from "@/integrations/supabase/client";
import { Message, MessageType } from "@/components/chat/types";

interface SendMessageParams {
  content: string;
  type: MessageType;
  room_id: string;
  file_url?: string;
  reply_to?: string;
  is_temporary?: boolean;
}

// Helper to safely extract profile data
const safeGetProfile = (profileData: any) => {
  if (!profileData || typeof profileData !== 'object') return null;
  
  return {
    id: profileData.id || '',
    user_id: profileData.user_id || '',
    username: profileData.username || '',
    avatar_url: profileData.avatar_url || '',
    full_name: profileData.full_name || ''
  };
};

/**
 * Buscar mensagens de uma sala (sem cache manual - React Query cuida disso)
 * NOTA: Profiles agora devem ser buscados separadamente com useProfileData
 */
export const fetchMessages = async (roomId: string, limit = 50, offset = 0): Promise<Message[]> => {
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
        profile_data,
        is_temporary
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Error fetching messages:", error);
      throw new Error(error.message);
    }

    if (!data) return [];

    // Transform messages - profile_data já vem do banco
    const messages: Message[] = await Promise.all(
      data.map(async (message) => {
        const safeProfile = safeGetProfile(message.profile_data);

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
              profile_data,
              is_temporary
            `)
            .eq('id', message.reply_to)
            .single();

          if (replyData) {
            const safeReplyProfile = safeGetProfile(replyData.profile_data);

            replyTo = {
              id: replyData.id,
              content: replyData.content || '',
              sender: replyData.user_id,
              timestamp: replyData.created_at,
              type: replyData.type as MessageType,
              profile: safeReplyProfile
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
          profile: safeProfile,
          is_temporary: message.is_temporary || false
        };
      })
    );

    return messages;
  } catch (error) {
    console.error("Error in fetchMessages:", error);
    throw error;
  }
};

/**
 * Enviar mensagem (busca profile na hora do envio)
 */
export const sendMessage = async (params: SendMessageParams): Promise<Message> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }
    
    // Buscar profile do usuário atual
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('id, user_id, username, avatar_url, full_name')
      .eq('user_id', user.id)
      .single();
    
    const messageData = {
      content: params.content,
      user_id: user.id,
      room_id: params.room_id,
      group_id: 'public',
      type: params.type,
      file_url: params.file_url || null,
      profile_data: userProfile || null,
      reply_to: params.reply_to || null,
      is_temporary: params.is_temporary || false
    };
    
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
    
    const safeProfile = safeGetProfile(userProfile);
    
    return {
      id: data.id,
      content: data.content || '',
      sender: data.user_id,
      timestamp: data.created_at,
      type: data.type as MessageType,
      file_url: data.file_url || undefined,
      profile: safeProfile,
      is_temporary: data.is_temporary || false
    };
  } catch (error) {
    console.error("Error in sendMessage:", error);
    throw error;
  }
};
