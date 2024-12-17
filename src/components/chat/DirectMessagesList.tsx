import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  profile_data: any;
  last_message: string;
  last_message_time: string;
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

    // Group messages by conversation and get the latest message
    const conversationsMap = new Map();
    data?.forEach((message) => {
      const otherId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
      if (!conversationsMap.has(otherId) || new Date(message.created_at) > new Date(conversationsMap.get(otherId).created_at)) {
        conversationsMap.set(otherId, message);
      }
    });

    setConversations(Array.from(conversationsMap.values()));
  };

  const handleConversationClick = (userId: string) => {
    navigate(`/chat/direct/${userId}`);
  };

  return (
    <div className="flex flex-col space-y-2 p-4 mt-16 mb-20">
      {conversations.map((conversation) => {
        const isReceiver = conversation.receiver_id === user?.id;
        const profile = conversation.profile_data;
        const otherUserId = isReceiver ? conversation.sender_id : conversation.receiver_id;

        return (
          <div
            key={conversation.id}
            onClick={() => handleConversationClick(otherUserId)}
            className="flex items-center space-x-4 p-4 rounded-lg bg-dark-lighter cursor-pointer hover:bg-dark-lightest transition-colors"
          >
            <div className="relative">
              <Avatar>
                <AvatarImage src={profile?.avatar_url} />
                <AvatarFallback>
                  {profile?.full_name?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {profile?.is_couple && (
                <div className="absolute -right-2 -bottom-1">
                  <Avatar className="h-6 w-6 border-2 border-dark">
                    <AvatarImage src={profile.partner_avatar_url} />
                    <AvatarFallback>
                      {profile.partner_name?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-white">
                  {profile?.full_name || "Usuário"}
                </h3>
                <span className="text-xs text-gray-400">
                  {formatDistanceToNow(new Date(conversation.last_message_time || conversation.created_at), {
                    addSuffix: true,
                    locale: ptBR
                  })}
                </span>
              </div>
              <p className="text-sm text-gray-300 truncate">
                {conversation.last_message || conversation.content}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}