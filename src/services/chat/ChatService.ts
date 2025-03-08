
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";
import { safeGet } from "@/utils/supabaseHelpers";

export const fetchMessages = async (roomId: string, groupId: string): Promise<Message[]> => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('room_id', roomId)
      .eq('group_id', groupId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return data.map((item) => ({
      id: item.id,
      content: item.content || '',
      sender: item.user_id,
      timestamp: item.created_at,
      type: item.type as "text" | "image" | "audio" | "emoji",
      profile: item.profile_data,
      file_url: item.file_url,
      replyTo: item.reply_to ? {
        id: item.reply_to,
        content: '',  // These fields will be populated from the actual message if needed
        sender: '',
        timestamp: '',
        type: "text" as const,
        profile: null,
      } : undefined
    }));
  } catch (error) {
    console.error('Error in fetchMessages:', error);
    return [];
  }
};

export const sendMessage = async (
  roomId: string,
  groupId: string,
  content: string,
  userId: string,
  type: string = 'text',
  profile: any = null,
  replyTo?: string,
  fileUrl?: string
): Promise<Message | null> => {
  try {
    const messageData = {
      room_id: roomId,
      group_id: groupId,
      content,
      user_id: userId,
      type,
      profile_data: profile,
      reply_to: replyTo,
      file_url: fileUrl
    };

    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select('*')
      .single();

    if (error) {
      console.error('Error sending message:', error);
      return null;
    }

    return {
      id: data.id,
      content: data.content || '',
      sender: data.user_id,
      timestamp: data.created_at,
      type: data.type as "text" | "image" | "audio" | "emoji",
      profile: data.profile_data,
      file_url: data.file_url,
      replyTo: data.reply_to ? {
        id: data.reply_to,
        content: '',
        sender: '',
        timestamp: '',
        type: "text" as const,
        profile: null,
      } : undefined
    };
  } catch (error) {
    console.error('Error in sendMessage:', error);
    return null;
  }
};
