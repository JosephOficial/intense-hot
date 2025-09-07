import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";
import { User } from "@supabase/supabase-js";
import { Dispatch, SetStateAction } from "react";
import { Database } from "@/integrations/supabase/types";

type Profile = Database['public']['Tables']['profiles']['Row'];

export function useMessageHandling(
  groupId: string,
  user: User | null,
  setMessages: Dispatch<SetStateAction<Message[]>>,
  setMessageCount: Dispatch<SetStateAction<number>>,
  setReplyTo: Dispatch<SetStateAction<Message | null>>
) {
  const { toast } = useToast();

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Você precisa estar logado para enviar mensagens",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile) {
        toast({
          title: "Erro",
          description: "Perfil não encontrado",
          variant: "destructive",
        });
        return;
      }

      const messageData = {
        content: type === 'text' || type === 'emoji' ? content : fileUrl,
        group_id: groupId,
        room_id: groupId,
        user_id: user.id,
        type,
        profile_data: profile as Profile,
        reply_to: null
      };

      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert(messageData)
        .select()
        .single();

      if (messageError) throw messageError;

      const newMessage: Message = {
        id: message.id,
        content: message.content || '',
        sender: message.user_id,
        timestamp: new Date(message.created_at).toISOString(),
        type: message.type as Message["type"],
        profile: message.profile_data as Profile,
        replyTo: null
      };

      // Optimistic update - add message immediately
      setMessages(prev => [...prev, newMessage]);
      setMessageCount(prev => prev + 1);
      setReplyTo(null);

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Rollback optimistic update on error
      setMessages(prev => prev.slice(0, -1));
      setMessageCount(prev => prev - 1);
      
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  return { handleSendMessage };
}