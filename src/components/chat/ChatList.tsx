import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { Heart } from "lucide-react";

interface Profile {
  full_name: string;
  avatar_url: string | null;
  is_couple: boolean;
  partner_name: string | null;
  partner_avatar_url: string | null;
}

interface ChatItem {
  id: string;
  sender_id: string;
  receiver_id: string;
  last_message: string | null;
  last_message_time: string | null;
  is_group: boolean;
  group_name: string | null;
  group_image_url: string | null;
  profiles?: Profile;
}

export function ChatList() {
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const user = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const fetchChats = async () => {
      try {
        // First get all direct messages
        const { data: directMessages, error: messagesError } = await supabase
          .from('direct_messages')
          .select(`
            id,
            sender_id,
            receiver_id,
            last_message,
            last_message_time,
            is_group,
            group_name,
            group_image_url
          `)
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('last_message_time', { ascending: false });

        if (messagesError) throw messagesError;

        // Then fetch profiles for each unique user
        const uniqueChats = await Promise.all(
          directMessages.map(async (msg) => {
            const otherUserId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
            
            const { data: profileData, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('user_id', otherUserId)
              .single();

            if (profileError) {
              console.error('Error fetching profile:', profileError);
              return {
                ...msg,
                profiles: null
              };
            }

            return {
              ...msg,
              profiles: profileData as Profile
            };
          })
        );

        // Remove duplicates based on the other user's ID
        const filteredChats = uniqueChats.reduce((acc: ChatItem[], curr) => {
          const otherUserId = curr.sender_id === user.id ? curr.receiver_id : curr.sender_id;
          const existingChat = acc.find(chat => 
            (chat.sender_id === otherUserId || chat.receiver_id === otherUserId) && !chat.is_group
          );

          if (!existingChat) {
            acc.push(curr);
          }
          return acc;
        }, []);

        setChats(filteredChats);
      } catch (error) {
        console.error('Error fetching chats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();

    // Subscribe to new messages
    const channel = supabase
      .channel('chat_updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(sender_id=eq.${user.id},receiver_id=eq.${user.id})`
        },
        () => {
          fetchChats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleChatClick = (chat: ChatItem) => {
    if (chat.is_group) {
      // Handle group chat navigation
      navigate(`/chat/${chat.id}`);
    } else {
      const otherUserId = chat.sender_id === user?.id ? chat.receiver_id : chat.sender_id;
      navigate(`/chat/direct/${otherUserId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-2 p-4">
      {chats.map((chat) => (
        <div
          key={chat.id}
          onClick={() => handleChatClick(chat)}
          className="flex items-center space-x-4 p-4 rounded-lg bg-dark-lighter hover:bg-dark-lighter/80 cursor-pointer transition-colors"
        >
          <div className="relative">
            <Avatar className="h-12 w-12">
              {chat.is_group ? (
                <AvatarImage src={chat.group_image_url || ''} />
              ) : (
                <AvatarImage src={chat.profiles?.avatar_url || ''} />
              )}
              <AvatarFallback>
                {chat.is_group 
                  ? chat.group_name?.[0]?.toUpperCase() 
                  : chat.profiles?.full_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            {!chat.is_group && chat.profiles?.is_couple && chat.profiles?.partner_avatar_url && (
              <div className="absolute -right-2 -bottom-1">
                <Avatar className="h-8 w-8 border-2 border-dark">
                  <AvatarImage src={chat.profiles.partner_avatar_url} />
                  <AvatarFallback>
                    {chat.profiles.partner_name?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <Heart className="absolute -bottom-1 -right-1 h-3 w-3 text-red-500 fill-red-500" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-baseline">
              <h3 className="text-sm font-semibold truncate">
                {chat.is_group ? chat.group_name : chat.profiles?.full_name}
                {!chat.is_group && chat.profiles?.is_couple && chat.profiles?.partner_name && (
                  <span className="text-gray-400"> & {chat.profiles.partner_name}</span>
                )}
              </h3>
              {chat.last_message_time && (
                <span className="text-xs text-gray-400 flex-shrink-0">
                  {formatDistanceToNow(new Date(chat.last_message_time), { addSuffix: true })}
                </span>
              )}
            </div>
            {chat.last_message && (
              <p className="text-sm text-gray-400 truncate">{chat.last_message}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}