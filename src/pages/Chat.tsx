import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { Message } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { chatRooms } from "@/data/RoomData";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string | null;
  created_at: string;
  profile_data: {
    full_name: string;
    avatar_url: string;
  };
  read_at: string | null;
  file_url: string | null;
  type: string;
  group_name: string | null;
  group_image_url: string | null;
  is_group: boolean;
  last_message: string | null;
  last_message_time: string | null;
}

const Chat = () => {
  const [activeTab, setActiveTab] = useState<'groups' | 'direct'>('groups');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const user = useUser();
  const { toast } = useToast();

  // Reorder rooms to put "TODAS AS REGIÕES" first
  const orderedRooms = chatRooms.map(room => ({
    ...room,
    groups: [...room.groups].sort((a, b) => {
      if (a.name.includes("TODAS AS REGIÕES")) return -1;
      if (b.name.includes("TODAS AS REGIÕES")) return 1;
      return 0;
    })
  }));

  useEffect(() => {
    if (!user) return;

    const fetchDirectMessages = async () => {
      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching direct messages:', error);
        toast({
          title: "Erro",
          description: "Falha ao carregar mensagens diretas",
          variant: "destructive",
        });
        return;
      }

      const transformedData: DirectMessage[] = data.map((msg: any) => ({
        ...msg,
        profile_data: {
          full_name: msg.profile_data?.full_name || 'Unknown',
          avatar_url: msg.profile_data?.avatar_url || null
        }
      }));

      setDirectMessages(transformedData);
    };

    fetchDirectMessages();

    const channel = supabase
      .channel('direct_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(sender_id=eq.${user.id},receiver_id=eq.${user.id})`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as any;
            const transformedMessage: DirectMessage = {
              ...newMessage,
              profile_data: {
                full_name: newMessage.profile_data?.full_name || 'Unknown',
                avatar_url: newMessage.profile_data?.avatar_url || null
              }
            };
            setDirectMessages(prev => [transformedMessage, ...prev]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleSendMessage = async (content: string, type: string = 'text') => {
    if (!user || !content.trim() || !selectedChat) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!profile) {
        toast({
          title: "Erro",
          description: "Perfil não encontrado",
          variant: "destructive",
        });
        return;
      }

      // Check if we're in direct messages tab
      if (activeTab === 'direct') {
        // For direct messages, verify the receiver exists
        const { data: receiverProfile, error: receiverError } = await supabase
          .from('profiles')
          .select('user_id')
          .eq('id', selectedChat)
          .single();

        if (receiverError || !receiverProfile?.user_id) {
          toast({
            title: "Erro",
            description: "Destinatário não encontrado",
            variant: "destructive",
          });
          return;
        }

        const messageData = {
          content,
          type,
          sender_id: user.id,
          receiver_id: receiverProfile.user_id, // Use the user_id from the profile
          profile_data: {
            full_name: profile.full_name,
            avatar_url: profile.avatar_url
          }
        };

        const { error } = await supabase
          .from('direct_messages')
          .insert(messageData);

        if (error) throw error;
      } else {
        // Handle group messages
        const messageData = {
          content,
          type,
          group_id: selectedChat,
          room_id: '1', // You might want to make this dynamic
          user_id: user.id,
          profile_data: {
            full_name: profile.full_name,
            avatar_url: profile.avatar_url
          }
        };

        const { error } = await supabase
          .from('messages')
          .insert(messageData);

        if (error) throw error;
      }

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  const filteredRooms = orderedRooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDirectMessages = directMessages.filter(dm =>
    dm.profile_data.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-dark pb-16">
      <ChatLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        rooms={filteredRooms}
        directMessages={filteredDirectMessages}
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
        onSendMessage={handleSendMessage}
        messages={messages}
        currentUser={user}
      />
      <BottomNav />
    </div>
  );
};

export default Chat;