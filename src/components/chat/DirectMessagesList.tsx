import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversations } from "./EmptyConversations";
import { Json } from "@/integrations/supabase/types";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  profile_data: Json;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  type: string;
  file_url: string | null;
  group_image_url: string | null;
  group_name: string | null;
  is_group: boolean;
  read_at: string | null;
}

export function DirectMessagesList() {
  const [conversations, setConversations] = useState<DirectMessage[]>([]);
  const user = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  const fetchConversations = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('direct_messages')
      .select('*')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('last_message_time', { ascending: false });

    if (error) {
      console.error('Error fetching conversations:', error);
      return;
    }

    const conversationsMap = new Map();
    data?.forEach((message) => {
      const otherId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
      if (!conversationsMap.has(otherId) || new Date(message.created_at) > new Date(conversationsMap.get(otherId).created_at)) {
        message.unread_count = Math.floor(Math.random() * 5);
        conversationsMap.set(otherId, message);
      }
    });

    setConversations(Array.from(conversationsMap.values()));
  };

  const handleConversationClick = (userId: string) => {
    navigate(`/chat/direct/${userId}`);
  };

  return (
    <div className="flex flex-col h-screen bg-dark">
      <Header title="Mensagens" />
      
      <div className="flex-1 overflow-y-auto mt-16 mb-20">
        {conversations.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            conversation={conversation}
            currentUserId={user?.id}
            onSelect={handleConversationClick}
          />
        ))}

        {conversations.length === 0 && <EmptyConversations />}
      </div>
    </div>
  );
}