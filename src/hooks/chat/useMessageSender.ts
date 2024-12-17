import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { User } from "@supabase/auth-helpers-react";

export function useMessageSender(user: User | null) {
  const { toast } = useToast();

  const handleSendMessage = async (
    content: string,
    type: string = 'text',
    selectedChat: string | null,
    activeTab: 'groups' | 'direct'
  ) => {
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

      if (activeTab === 'direct') {
        await handleDirectMessage(content, type, selectedChat, user.id, profile);
      } else {
        await handleGroupMessage(content, type, selectedChat, user.id, profile);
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

  const handleDirectMessage = async (
    content: string,
    type: string,
    selectedChat: string,
    userId: string,
    profile: any
  ) => {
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
      sender_id: userId,
      receiver_id: receiverProfile.user_id,
      profile_data: {
        full_name: profile.full_name,
        avatar_url: profile.avatar_url
      }
    };

    const { error } = await supabase
      .from('direct_messages')
      .insert(messageData);

    if (error) throw error;
  };

  const handleGroupMessage = async (
    content: string,
    type: string,
    selectedChat: string,
    userId: string,
    profile: any
  ) => {
    const messageData = {
      content,
      type,
      group_id: selectedChat,
      room_id: '1',
      user_id: userId,
      profile_data: {
        full_name: profile.full_name,
        avatar_url: profile.avatar_url
      }
    };

    const { error } = await supabase
      .from('messages')
      .insert(messageData);

    if (error) throw error;
  };

  return { handleSendMessage };
}