import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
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

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const uniqueConversations = data?.reduce((acc: DirectMessage[], curr) => {
        const existingConv = acc.find(conv => 
          (conv.sender_id === curr.sender_id && conv.receiver_id === curr.receiver_id) ||
          (conv.sender_id === curr.receiver_id && conv.receiver_id === curr.sender_id)
        );

        if (!existingConv) {
          acc.push({
            ...curr,
            unread_count: 0
          });
        }
        return acc;
      }, []);

      setConversations(uniqueConversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!conversations.length) {
    return <EmptyConversations />;
  }

  return (
    <div className="space-y-2">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation.id}
          conversation={conversation}
          currentUserId={conversation.sender_id}
          onSelect={() => {}}
        />
      ))}
    </div>
  );
}