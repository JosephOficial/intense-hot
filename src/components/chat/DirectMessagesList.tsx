import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Check, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  profile_data: any;
  last_message: string;
  last_message_time: string;
  unread_count?: number;
  type: string;
  file_url?: string | null;
  group_image_url?: string | null;
  group_name?: string | null;
  is_group?: boolean;
  read_at?: string | null;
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
        {conversations.map((conversation) => {
          const isReceiver = conversation.receiver_id === user?.id;
          const profile = conversation.profile_data;
          const otherUserId = isReceiver ? conversation.sender_id : conversation.receiver_id;

          return (
            <div
              key={conversation.id}
              onClick={() => handleConversationClick(otherUserId)}
              className="flex items-center px-4 py-3 border-b border-gray-800 hover:bg-dark-lighter cursor-pointer transition-colors"
            >
              <div className="relative flex-shrink-0">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback>
                    {profile?.full_name?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {profile?.is_online && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-dark" />
                )}
              </div>

              <div className="flex-1 min-w-0 ml-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-white font-medium truncate">
                    {profile?.full_name || "Usuário"}
                  </h3>
                  <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                    {formatDistanceToNow(new Date(conversation.last_message_time || conversation.created_at), {
                      addSuffix: true,
                      locale: ptBR
                    })}
                  </span>
                </div>
                
                <div className="flex items-center text-sm">
                  <div className="flex items-center text-gray-400 mr-1">
                    {isReceiver ? null : <Check className="h-4 w-4 mr-1" />}
                  </div>
                  <p className="text-gray-400 truncate">
                    {conversation.last_message || conversation.content || "Nova mensagem"}
                  </p>
                </div>
              </div>

              {conversation.unread_count > 0 && (
                <div className="ml-2 bg-primary rounded-full h-5 w-5 flex items-center justify-center">
                  <span className="text-xs text-white">{conversation.unread_count}</span>
                </div>
              )}
            </div>
          );
        })}

        {conversations.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <MessageCircle className="h-12 w-12 mb-2" />
            <p>Nenhuma conversa ainda</p>
          </div>
        )}
      </div>
    </div>
  );
}