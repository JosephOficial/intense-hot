import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";
import { useMessages } from "./chat/useMessages";
import { usePresence } from "./chat/usePresence";
import { useMessageSubscription } from "./chat/useMessageSubscription";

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

export function useChatRoom(groupId: string) {
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const user = useUser();
  const { toast } = useToast();

  const { messages, setMessages, messageCount, setMessageCount, fetchMessages } = useMessages({
    tableName: 'messages',
    conditions: { group_id: groupId }
  });

  const { onlineUsers } = usePresence('online_users');

  useMessageSubscription({
    tableName: 'messages',
    conditions: { group_id: groupId },
    onNewMessage: (newMessage) => {
      // Ensure we don't add duplicate messages
      setMessages(prev => {
        const messageExists = prev.some(msg => msg.id === newMessage.id);
        if (messageExists) return prev;
        return [...prev, newMessage];
      });
      setMessageCount(prev => prev + 1);
    },
    onDeleteMessages: () => {
      setMessages([]);
      setMessageCount(0);
    }
  });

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

      // Create a plain object that can be safely serialized to JSON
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

      const { data: message, error: messageError } = await supabase
        .from('messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          group_id: groupId,
          room_id: '1',
          user_id: user.id,
          type,
          profile_data: profileData as any, // Type assertion needed for Supabase's JSON column
          reply_to: replyTo?.id || null
        })
        .select()
        .single();

      if (messageError) throw messageError;

      // Only add the message locally if it wasn't added by the subscription
      setMessages(prev => {
        const messageExists = prev.some(msg => msg.id === message.id);
        if (messageExists) return prev;
        
        const newMessage: Message = {
          id: message.id,
          content: message.content || message.file_url || '',
          sender: message.user_id,
          timestamp: new Date(message.created_at).toLocaleTimeString(),
          type: message.type as Message["type"],
          profile: message.profile_data as unknown as Profile, // First cast to unknown, then to Profile
          replyTo: message.reply_to
        };
        
        return [...prev, newMessage];
      });
      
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

  return {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    refetchMessages: fetchMessages,
    user
  };
}