import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  avatar_url: string | null;
  full_name: string | null;
  is_couple: boolean;
  partner_name: string | null;
  partner_avatar_url: string | null;
}

export function useMessageHandling(groupId: string, user: any, setMessages: any, setMessageCount: any, setReplyTo: any) {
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

      const profileData = {
        id: profile.id,
        user_id: profile.user_id,
        username: profile.username,
        avatar_url: profile.avatar_url,
        full_name: profile.full_name,
        is_couple: profile.is_couple || false,
        partner_name: profile.partner_name,
        partner_avatar_url: profile.partner_avatar_url
      };

      const messageData = {
        content: type === 'text' || type === 'emoji' ? content : null,
        file_url: fileUrl || null,
        group_id: groupId,
        room_id: '1',
        user_id: user.id,
        type,
        profile_data: profileData,
      };

      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert(messageData)
        .select()
        .single();

      if (messageError) throw messageError;

      const newMessage: Message = {
        id: message.id,
        content: message.content || message.file_url || '',
        sender: message.user_id,
        timestamp: new Date(message.created_at).toISOString(),
        type: message.type as Message["type"],
        profile: message.profile_data as unknown as Profile,
      };

      setMessages(prev => [...prev, newMessage]);
      setMessageCount(prev => prev + 1);
      setReplyTo(null);

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  return { handleSendMessage };
}