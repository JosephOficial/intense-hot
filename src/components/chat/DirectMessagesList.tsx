import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { Loader2 } from "lucide-react";
import { Json } from "@/integrations/supabase/types";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  file_url: string;
  type: string;
  created_at: string;
  read_at: string;
  profile_data: Json;
  group_name: string;
  group_image_url: string;
  is_group: boolean;
  last_message: string;
  last_message_time: string;
  unread_count: number;
}

export function DirectMessagesList() {
  const [conversations, setConversations] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
    subscribeToMessages();
  }, []);

  const fetchConversations = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('direct_messages')
        .select(`
          *,
          sender:profiles!direct_messages_sender_id_fkey(
            user_id,
            full_name,
            avatar_url,
            is_online
          ),
          receiver:profiles!direct_messages_receiver_id_fkey(
            user_id,
            full_name,
            avatar_url,
            is_online
          )
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group messages by conversation and get the latest message
      const conversationMap = new Map();
      data?.forEach(message => {
        const otherUser = message.sender_id === user.id ? message.receiver : message.sender;
        const conversationId = [message.sender_id, message.receiver_id].sort().join('-');
        
        if (!conversationMap.has(conversationId) || 
            new Date(message.created_at) > new Date(conversationMap.get(conversationId).created_at)) {
          conversationMap.set(conversationId, {
            ...message,
            profile_data: otherUser,
            last_message: message.content,
            last_message_time: message.created_at,
            unread_count: !message.read_at && message.receiver_id === user.id ? 1 : 0
          });
        }
      });

      setConversations(Array.from(conversationMap.values()));
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel('direct_messages_channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'direct_messages'
      }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSelectConversation = (userId: string) => {
    navigate(`/chat/direct/${userId}`);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!conversations.length) {
    return <EmptyConversations />;
  }

  return (
    <div className="min-h-screen bg-dark pt-16 pb-20">
      <div className="space-y-2">
        {conversations.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            conversation={conversation}
            currentUserId={conversation.sender_id}
            onSelect={handleSelectConversation}
          />
        ))}
      </div>
    </div>
  );
}