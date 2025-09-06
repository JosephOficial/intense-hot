import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";

export function useDirectChat(userId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [onlineUsers] = useState(new Set<string>());
  const user = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (!userId || !user?.id) return;

    const fetchMessages = async () => {
      try {
        const { data: messagesData, error: messagesError } = await supabase
          .from('direct_messages')
          .select('*')
          .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
          .order('created_at', { ascending: true });

        if (messagesError) throw messagesError;

        const formattedMessages: Message[] = messagesData.map(msg => ({
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: msg.sender_id,
          timestamp: new Date(msg.created_at).toISOString(),
          type: msg.type as Message["type"],
          profile: msg.profile_data as Message["profile"],
          replyTo: null
        }));

        setMessages(formattedMessages);
        setMessageCount(formattedMessages.length);

        // Marcar mensagens como lidas quando abrir a conversa
        await markMessagesAsRead();
      } catch (error) {
        console.error('Error fetching messages:', error);
        toast({
          title: "Erro",
          description: "Falha ao carregar mensagens",
          variant: "destructive",
        });
      }
    };

    const markMessagesAsRead = async () => {
      try {
        await supabase
          .from('direct_messages')
          .update({ read_at: new Date().toISOString() })
          .eq('receiver_id', user.id)
          .eq('sender_id', userId)
          .is('read_at', null);
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    };

    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (error) throw error;
        setProfile(data);
      } catch (error) {
        setError(error as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
    fetchProfile();

    const channel = supabase.channel(`direct_chat:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id}))`
        },
        async (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: payload.new.sender_id,
              timestamp: new Date(payload.new.created_at).toISOString(),
              type: payload.new.type as Message["type"],
              profile: payload.new.profile_data as Message["profile"],
              replyTo: null
            };
            setMessages(prev => [...prev, newMessage]);
            setMessageCount(prev => prev + 1);

            // Se recebeu mensagem do outro usuário, marcar como lida automaticamente
            if (payload.new.sender_id === userId) {
              await supabase
                .from('direct_messages')
                .update({ read_at: new Date().toISOString() })
                .eq('id', payload.new.id);
            }
          } else if (payload.eventType === 'DELETE') {
            setMessages([]);
            setMessageCount(0);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [userId, user?.id, toast]);

  const sendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user || !userId) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const { error } = await supabase
        .from('direct_messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          sender_id: user.id,
          receiver_id: userId,
          type,
          profile_data: profile
        });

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

  const refetchMessages = async () => {
    if (!userId || !user?.id) return;

    try {
      const { data: messagesData, error: messagesError } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      const formattedMessages: Message[] = messagesData.map(msg => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: msg.sender_id,
        timestamp: new Date(msg.created_at).toISOString(),
        type: msg.type as Message["type"],
        profile: msg.profile_data as Message["profile"],
        replyTo: null
      }));

      setMessages(formattedMessages);
      setMessageCount(formattedMessages.length);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  return {
    messages,
    messageCount,
    profile,
    onlineUsers,
    sendMessage,
    user,
    isLoading,
    error,
    refetchMessages
  };
}