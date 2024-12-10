import { BottomNav } from "@/components/BottomNav";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { ChatListItem } from "@/components/chat/ChatListItem";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Json } from "@/integrations/supabase/types";

interface ProfileData {
  full_name: string;
  avatar_url: string | null;
}

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  profile_data: ProfileData;
  last_message: string;
  last_message_time: string;
  file_url: string | null;
  group_image_url: string | null;
  group_name: string | null;
  is_group: boolean;
  read_at: string | null;
}

const Chat = () => {
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDirectMessages = async () => {
      try {
        const { data: user } = await supabase.auth.getUser();
        if (!user.user) return;

        const { data, error } = await supabase
          .from('direct_messages')
          .select('*')
          .or(`sender_id.eq.${user.user.id},receiver_id.eq.${user.user.id}`)
          .order('last_message_time', { ascending: false });

        if (error) throw error;

        // Transform the data to match our DirectMessage type
        const transformedData: DirectMessage[] = (data || []).map(message => ({
          ...message,
          profile_data: message.profile_data as ProfileData,
        }));

        setDirectMessages(transformedData);
      } catch (error) {
        console.error('Error fetching direct messages:', error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar as mensagens",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDirectMessages();
  }, [toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0E1621] flex items-center justify-center">
        <div className="text-white">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1621]">
      <ChatLayout>
        <div className="flex flex-col">
          {directMessages.length === 0 ? (
            <div className="text-center p-4 text-gray-400">
              Nenhuma mensagem ainda
            </div>
          ) : (
            directMessages.map((message) => (
              <ChatListItem
                key={message.id}
                name={message.profile_data.full_name}
                avatar={message.profile_data.avatar_url || message.profile_data.full_name[0]}
                lastMessage={message.last_message}
                time={new Date(message.last_message_time).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
                unread={0} // You can implement unread count logic later
              />
            ))
          )}
        </div>
      </ChatLayout>
      <BottomNav />
    </div>
  );
};

export default Chat;