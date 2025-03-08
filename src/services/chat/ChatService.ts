
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";

export const fetchMessages = async (groupId: string, limit = 50, offset = 0): Promise<Message[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('group_id', groupId)
      .order('created_at', { ascending: false })
      .limit(limit)
      .range(offset, offset + limit - 1);

    if (error) throw error;

    if (!data) return [];

    return data.map((message: any) => ({
      id: message.id,
      content: message.content || '',
      sender: message.user_id,
      timestamp: new Date(message.created_at).toISOString(),
      type: message.type as Message["type"],
      profile: message.profile_data,
      replyTo: message.reply_to ? {
        id: message.reply_to,
        content: '', // We don't have this info from the initial query
        sender: '',
        timestamp: '',
        type: 'text',
        profile: null
      } : null
    }));
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
};

export const sendMessage = async (
  content: string, 
  groupId: string, 
  userId: string, 
  type: string, 
  profile: any,
  replyTo: string | null = null
): Promise<Message | null> => {
  try {
    const messageData = {
      content,
      group_id: groupId,
      room_id: groupId,
      user_id: userId,
      type,
      profile_data: profile,
      reply_to: replyTo
    };

    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      content: data.content || '',
      sender: data.user_id,
      timestamp: new Date(data.created_at).toISOString(),
      type: data.type as Message["type"],
      profile: data.profile_data,
      replyTo: data.reply_to ? {
        id: data.reply_to,
        content: '',
        sender: '',
        timestamp: '',
        type: 'text',
        profile: null
      } : null
    };
  } catch (error) {
    console.error("Error sending message:", error);
    return null;
  }
};

export const getLatestMessage = async (userId: string) => {
  // Implementation for getLatestMessage
  return null;
};
