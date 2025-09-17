
import { supabase } from "@/integrations/supabase/client";
import { Message, MessageType } from "@/components/chat/types";

// Cache for profiles to avoid repeated queries
const profileCache = new Map<string, any>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

interface CachedProfile {
  data: any;
  timestamp: number;
}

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

// Optimized profile fetching with cache
const fetchProfileWithCache = async (userId: string) => {
  const cached = profileCache.get(userId) as CachedProfile;
  const now = Date.now();
  
  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.data;
  }
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, user_id, username, avatar_url, full_name')
    .eq('user_id', userId)
    .single();
  
  if (profile) {
    profileCache.set(userId, { data: profile, timestamp: now });
  }
  
  return profile;
};

// Batch fetch profiles for multiple users
const batchFetchProfiles = async (userIds: string[]) => {
  const uniqueUserIds = [...new Set(userIds)];
  const uncachedIds: string[] = [];
  const profiles: Record<string, any> = {};
  const now = Date.now();
  
  // Check cache first
  uniqueUserIds.forEach(userId => {
    const cached = profileCache.get(userId) as CachedProfile;
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      profiles[userId] = cached.data;
    } else {
      uncachedIds.push(userId);
    }
  });
  
  // Fetch uncached profiles in one query
  if (uncachedIds.length > 0) {
    const { data: fetchedProfiles } = await supabase
      .from('profiles')
      .select('id, user_id, username, avatar_url, full_name')
      .in('user_id', uncachedIds);
    
    if (fetchedProfiles) {
      fetchedProfiles.forEach(profile => {
        profiles[profile.user_id] = profile;
        profileCache.set(profile.user_id, { data: profile, timestamp: now });
      });
    }
  }
  
  return profiles;
};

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
        profile_data,
        is_temporary
      `)
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
      throw new Error(error.message);
    }

    if (!data) return [];

    // Get all unique user IDs for batch profile fetching
    const userIds = [...new Set(data.map(msg => msg.user_id))];
    const profiles = await batchFetchProfiles(userIds);

    // Transform messages with optimized profile handling
    const messages: Message[] = await Promise.all(
      data.map(async (message) => {
        let profileData = message.profile_data;
        
        // Use cached profile if message doesn't have profile data
        if (!profileData) {
          profileData = profiles[message.user_id];
        }

        const safeProfile = safeGetProfile(profileData);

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
            let replyProfileData = replyData.profile_data;
            
            if (!replyProfileData) {
              replyProfileData = profiles[replyData.user_id];
            }

            const safeReplyProfile = safeGetProfile(replyProfileData);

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

export const sendMessage = async (params: SendMessageParams): Promise<Message> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }
    
    // Use cached profile or fetch if not available
    const userProfile = await fetchProfileWithCache(user.id);
    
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
