import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "@/components/chat/types";

export function useDirectChat(userId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [profile, setProfile] = useState<any>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const user = useUser();
  const { toast } = useToast();

  const fetchMessages = async () => {
    if (!user || !userId) return;

    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .select()
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const messagesWithProfiles = await Promise.all(
        data.map(async (msg) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select()
            .eq('user_id', msg.sender_id)
            .single();

          return {
            id: msg.id,
            content: msg.content || msg.file_url || '',
            sender: msg.sender_id,
            timestamp: new Date(msg.created_at).toLocaleTimeString(),
            type: msg.type as Message["type"],
            profile: profileData || null,
          };
        })
      );

      setMessages(messagesWithProfiles);
      setMessageCount(messagesWithProfiles.length);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar mensagens",
        variant: "destructive",
      });
    }
  };

  const sendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user || !userId) return;

    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select()
        .eq('user_id', user.id)
        .single();

      const messageData = {
        sender_id: user.id,
        receiver_id: userId,
        content: content,
        type: type,
        file_url: fileUrl,
        profile_data: profileData
      };

      const { error } = await supabase
        .from('direct_messages')
        .insert(messageData);

      if (error) throw error;

      // Atualiza a última mensagem
      await supabase
        .from('direct_messages')
        .update({
          last_message: content,
          last_message_time: new Date().toISOString()
        })
        .eq('sender_id', user.id)
        .eq('receiver_id', userId);

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (userId) {
      fetchProfile();
      fetchMessages();
      
      const channel = supabase
        .channel('direct_messages')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'direct_messages',
            filter: `or(and(sender_id.eq.${user?.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user?.id}))`,
          },
          (payload) => {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: payload.new.sender_id,
              timestamp: new Date(payload.new.created_at).toLocaleTimeString(),
              type: payload.new.type as Message["type"],
              profile: payload.new.profile_data,
            };
            setMessages((prev) => [...prev, newMessage]);
            setMessageCount(prev => prev + 1);
          }
        )
        .subscribe();

      const presenceChannel = supabase.channel(`room_${userId}_${user?.id}`)
        .on('presence', { event: 'sync' }, () => {
          const state = presenceChannel.presenceState();
          const online = new Set(Object.keys(state));
          setOnlineUsers(online);
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED' && user) {
            await presenceChannel.track({ 
              user_id: user.id,
              online_at: new Date().toISOString(),
            });
          }
        });

      return () => {
        supabase.removeChannel(channel);
        supabase.removeChannel(presenceChannel);
      };
    }
  }, [userId, user?.id]);

  const fetchProfile = async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('profiles')
        .select()
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          setProfile(null);
        } else {
          throw error;
        }
        return;
      }

      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError(error as Error);
      toast({
        title: "Erro",
        description: "Falha ao carregar perfil",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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
    refetchMessages: fetchMessages
  };
}