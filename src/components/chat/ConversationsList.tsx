import { useEffect, useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

interface Conversation {
  id: string;
  sender_id: string;
  receiver_id: string;
  last_message: string;
  last_message_time: string;
  profile_data: {
    username: string;
    full_name: string;
    avatar_url: string;
    is_couple: boolean;
    partner_avatar_url: string | null;
    partner_name: string | null;
  };
}

export function ConversationsList() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const user = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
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
      data.forEach((message) => {
        const otherId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        const key = [message.sender_id, message.receiver_id].sort().join('-');
        
        if (!conversationsMap.has(key) || new Date(message.last_message_time) > new Date(conversationsMap.get(key).last_message_time)) {
          conversationsMap.set(key, {
            ...message,
            otherId
          });
        }
      });

      const conversationsArray = Array.from(conversationsMap.values());
      setConversations(conversationsArray);
    };

    fetchConversations();

    // Subscribe to new messages
    const channel = supabase
      .channel('direct_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(sender_id.eq.${user.id},receiver_id.eq.${user.id})`
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleConversationClick = (conversation: Conversation) => {
    const otherId = conversation.sender_id === user?.id ? conversation.receiver_id : conversation.sender_id;
    navigate(`/chat/direct/${otherId}`);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-dark">
      <div className="sticky top-0 z-10 bg-dark p-4 border-b border-gray-800">
        <input
          type="search"
          placeholder="Pesquisar..."
          className="w-full bg-dark-lighter rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="divide-y divide-gray-800">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            onClick={() => handleConversationClick(conversation)}
            className="flex items-center space-x-3 p-4 hover:bg-dark-lighter cursor-pointer transition-colors"
          >
            <div className="relative">
              <Avatar className="h-12 w-12">
                <AvatarImage src={conversation.profile_data?.avatar_url || ''} />
                <AvatarFallback>
                  {conversation.profile_data?.username?.[0]?.toUpperCase() || 
                   conversation.profile_data?.full_name?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>

              {conversation.profile_data?.is_couple && conversation.profile_data?.partner_avatar_url && (
                <div className="absolute -right-1 -bottom-1">
                  <Avatar className="h-6 w-6 border-2 border-dark">
                    <AvatarImage src={conversation.profile_data.partner_avatar_url} />
                    <AvatarFallback>
                      {conversation.profile_data.partner_name?.[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <Heart className="absolute -bottom-1 -right-1 h-3 w-3 text-red-500 fill-red-500" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <h3 className="text-white font-medium truncate">
                  {conversation.profile_data?.full_name || conversation.profile_data?.username || 'Usuário'}
                </h3>
                <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                  {formatDistanceToNow(new Date(conversation.last_message_time), {
                    addSuffix: true,
                    locale: ptBR
                  })}
                </span>
              </div>
              <p className="text-sm text-gray-400 truncate">
                {conversation.last_message}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}