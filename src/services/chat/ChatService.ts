
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/components/chat/types";

export const fetchMessages = async (roomId: string): Promise<Message[]> => {
  const { data, error } = await supabase
    .from('messages')
    .select(`
      id,
      content,
      sender,
      created_at,
      type,
      profile,
      file_url,
      reply_to_id,
      reply_to->id,
      reply_to->content,
      reply_to->sender,
      reply_to->created_at,
      reply_to->type,
      reply_to->profile
    `)
    .eq('room_id', roomId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching messages:', error);
    return [];
  }

  return data.map(item => {
    // Create a properly formatted replyTo object if there's a reply
    const replyTo = item.reply_to_id ? {
      id: item.reply_to?.id || '',
      content: item.reply_to?.content || '',
      sender: item.reply_to?.sender || '',
      timestamp: item.reply_to?.created_at || '',
      type: (item.reply_to?.type || 'text') as "text" | "image" | "audio" | "emoji",
      profile: item.reply_to?.profile ? {
        id: typeof item.reply_to.profile === 'object' ? item.reply_to.profile.id : '',
        user_id: typeof item.reply_to.profile === 'object' ? item.reply_to.profile.user_id : '',
        username: typeof item.reply_to.profile === 'object' ? item.reply_to.profile.username : '',
        avatar_url: typeof item.reply_to.profile === 'object' ? item.reply_to.profile.avatar_url : '',
        full_name: typeof item.reply_to.profile === 'object' ? item.reply_to.profile.full_name : '',
      } : undefined
    } : undefined;

    // Format the profile object properly
    let profileObj = {
      id: '',
      user_id: '',
      username: '',
      avatar_url: '',
      full_name: ''
    };

    if (item.profile && typeof item.profile === 'object') {
      profileObj = {
        id: item.profile.id || '',
        user_id: item.profile.user_id || '',
        username: item.profile.username || '',
        avatar_url: item.profile.avatar_url || '',
        full_name: item.profile.full_name || ''
      };
    }

    return {
      id: item.id,
      content: item.content,
      sender: item.sender,
      timestamp: item.created_at,
      type: item.type as "text" | "image" | "audio" | "emoji",
      profile: profileObj,
      file_url: item.file_url || '',
      replyTo
    } as Message;
  });
};

export const sendMessage = async (message: Omit<Message, 'id' | 'timestamp'>): Promise<Message | null> => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      content: message.content,
      sender: message.sender,
      room_id: message.room_id,
      type: message.type,
      profile: message.profile,
      file_url: message.file_url,
      reply_to_id: message.replyTo?.id
    })
    .select()
    .single();

  if (error) {
    console.error('Error sending message:', error);
    return null;
  }

  // Format the profile object properly
  let profileObj = {
    id: '',
    user_id: '',
    username: '',
    avatar_url: '',
    full_name: ''
  };

  if (data.profile && typeof data.profile === 'object') {
    profileObj = {
      id: data.profile.id || '',
      user_id: data.profile.user_id || '',
      username: data.profile.username || '',
      avatar_url: data.profile.avatar_url || '',
      full_name: data.profile.full_name || ''
    };
  }

  return {
    id: data.id,
    content: data.content,
    sender: data.sender,
    timestamp: data.created_at,
    type: data.type as "text" | "image" | "audio" | "emoji",
    profile: profileObj,
    file_url: data.file_url || '',
    room_id: data.room_id,
    replyTo: message.replyTo
  };
};
