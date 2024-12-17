import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { useParams } from "react-router-dom";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { Message } from "@/components/chat/types";
import { BottomNav } from "@/components/BottomNav";
import { useDirectMessages } from "@/hooks/chat/useDirectMessages";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

const Chat = () => {
  const [activeTab] = useState<'direct'>('direct');
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const user = useUser();
  const { toast } = useToast();
  const { roomId, groupId } = useParams();

  const { directMessages } = useDirectMessages(user);

  useEffect(() => {
    if (groupId) {
      setSelectedChat(groupId);
    }
  }, [groupId]);

  // Subscribe to real-time messages
  useEffect(() => {
    if (!selectedChat) return;

    const channel = supabase
      .channel(`room_${selectedChat}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${selectedChat}`
        },
        (payload) => {
          const profileData = payload.new.profile_data as Message["profile"];
          const newMessage: Message = {
            id: payload.new.id,
            content: payload.new.content || payload.new.file_url || '',
            sender: payload.new.user_id,
            timestamp: new Date(payload.new.created_at).toLocaleTimeString(),
            type: payload.new.type as Message["type"],
            profile: profileData,
          };
          setMessages(prev => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedChat]);

  // Fetch initial messages when selecting a chat
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedChat) return;

      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('group_id', selectedChat)
          .order('created_at', { ascending: true });

        if (error) throw error;

        const formattedMessages: Message[] = data.map(msg => ({
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: msg.user_id,
          timestamp: new Date(msg.created_at).toLocaleTimeString(),
          type: msg.type as Message["type"],
          profile: msg.profile_data as Message["profile"],
        }));

        setMessages(formattedMessages);
      } catch (error) {
        console.error('Error fetching messages:', error);
        toast({
          title: "Erro",
          description: "Falha ao carregar mensagens",
          variant: "destructive",
        });
      }
    };

    fetchMessages();
  }, [selectedChat, toast]);

  const onSendMessage = async (content: string, type: string = 'text', fileUrl?: string) => {
    if (!user || !selectedChat) return;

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

      const messageData = {
        content: type === 'text' ? content : null,
        file_url: fileUrl,
        group_id: selectedChat,
        room_id: roomId || '1',
        user_id: user.id,
        type,
        profile_data: {
          id: profile.id,
          user_id: profile.user_id,
          username: profile.username,
          avatar_url: profile.avatar_url,
          full_name: profile.full_name,
          is_couple: profile.is_couple || false,
          partner_name: profile.partner_name,
          partner_avatar_url: profile.partner_avatar_url
        },
      };

      const { error } = await supabase
        .from('messages')
        .insert(messageData);

      if (error) throw error;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  const filteredDirectMessages = directMessages.filter(dm =>
    dm.profile_data.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-dark pb-16">
      <ChatLayout
        activeTab={activeTab}
        onTabChange={() => {}}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        directMessages={filteredDirectMessages}
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
        onSendMessage={onSendMessage}
        messages={messages}
        currentUser={user}
      />
      <BottomNav />
    </div>
  );
};

export default Chat;