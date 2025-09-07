import { useState, useCallback, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Message, ChatUser } from "@/components/chat/types";
import { useToast } from "@/components/ui/use-toast";

export function useDirectChat(userId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [profile, setProfile] = useState<ChatUser | null>(null);
  const [onlineUsers] = useState(new Set<string>());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useUser();
  const { toast } = useToast();

  // Fetch messages and profile
  useEffect(() => {
    const fetchMessages = async () => {
      if (!user?.id || !userId) return;
      
      console.log('[DirectChat] Fetching messages between:', user.id, 'and', userId);
      
      try {
        setIsLoading(true);
        const { data: messagesData, error: messagesError } = await supabase
          .from('direct_messages')
          .select('*')
          .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
          .order('created_at', { ascending: true });

        if (messagesError) {
          console.error('[DirectChat] Error fetching messages:', messagesError);
          throw messagesError;
        }

        console.log('[DirectChat] Fetched messages:', messagesData?.length || 0);

        const formattedMessages: Message[] = messagesData.map(msg => ({
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: msg.sender_id,
          timestamp: new Date(msg.created_at).toISOString(),
          type: msg.type as Message["type"],
          profile: typeof msg.profile_data === 'string' 
            ? JSON.parse(msg.profile_data) 
            : msg.profile_data as Message["profile"],
          replyTo: null
        }));

        setMessages(formattedMessages);
        setMessageCount(formattedMessages.length);
        setError(null);
      } catch (error) {
        console.error('Error fetching messages:', error);
        setError('Falha ao carregar mensagens');
        toast({
          title: "Erro",
          description: "Falha ao carregar mensagens",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    const fetchProfile = async () => {
      if (!userId) return;
      
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (profileError) throw profileError;

        setProfile({
          id: profileData.id,
          username: profileData.username || '',
          avatar_url: profileData.avatar_url,
          full_name: profileData.full_name,
          online: false
        });
      } catch (error) {
        console.error('Error fetching profile:', error);
        setIsLoading(false);
      }
    };

    fetchMessages();
    fetchProfile();

    // Mark messages as read when entering the chat
    const markMessagesAsRead = async () => {
      if (!userId || !user?.id) return;
      
      try {
        await supabase
          .from('direct_messages')
          .update({ read_at: new Date().toISOString() })
          .eq('sender_id', userId)
          .eq('receiver_id', user.id)
          .is('read_at', null);
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    };

    markMessagesAsRead();

    // Real-time subscription
    const channel = supabase.channel(`direct_chat:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(and(sender_id.eq.${user?.id || ''},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user?.id || ''}))`
        },
        async (payload) => {
          console.log('[DirectChat] Real-time update:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: payload.new.sender_id,
              timestamp: new Date(payload.new.created_at).toISOString(),
              type: payload.new.type as Message["type"],
              profile: typeof payload.new.profile_data === 'string' 
                ? JSON.parse(payload.new.profile_data) 
                : payload.new.profile_data as Message["profile"],
              replyTo: null
            };
            
            // Mark message as read if it's from the other user
            if (payload.new.sender_id === userId) {
              await supabase
                .from('direct_messages')
                .update({ read_at: new Date().toISOString() })
                .eq('id', payload.new.id);
            }

            setMessages(prev => {
              const exists = prev.some(msg => msg.id === newMessage.id);
              if (exists) return prev;
              return [...prev, newMessage];
            });
            setMessageCount(prev => prev + 1);
          } else if (payload.eventType === 'DELETE') {
            fetchMessages();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, user?.id, toast]);

  const sendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user || !userId) return;

    console.log('[DirectChat] Sending message:', { content, type, fileUrl, userId });

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!profile) {
        console.error('[DirectChat] Profile not found');
        return;
      }

      // Optimistic update
      const tempMessage: Message = {
        id: `temp_${Date.now()}`,
        content: type === 'text' || type === 'emoji' ? content : fileUrl || '',
        sender: user.id,
        timestamp: new Date().toISOString(),
        type: type as Message["type"],
        profile: profile as Message["profile"],
        replyTo: null
      };

      setMessages(prev => [...prev, tempMessage]);

      const messageData = {
        content: type === 'text' || type === 'emoji' ? content : null,
        file_url: fileUrl || null,
        sender_id: user.id,
        receiver_id: userId,
        type,
        profile_data: profile
      };

      console.log('[DirectChat] Inserting message data:', messageData);

      const { data: insertedMessage, error } = await supabase
        .from('direct_messages')
        .insert(messageData)
        .select('*')
        .single();

      if (error) {
        console.error('[DirectChat] Insert error:', error);
        throw error;
      }

      console.log('[DirectChat] Message sent successfully:', insertedMessage);

      // Remove temp message
      setMessages(prev => prev.filter(msg => !msg.id.startsWith('temp_')));

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Remove temp message on error
      setMessages(prev => prev.filter(msg => !msg.id.startsWith('temp_')));
      
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  const refetchMessages = useCallback(async () => {
    if (!user?.id || !userId) return;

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
        profile: typeof msg.profile_data === 'string' 
          ? JSON.parse(msg.profile_data) 
          : msg.profile_data as Message["profile"],
        replyTo: null
      }));

      setMessages(formattedMessages);
      setMessageCount(formattedMessages.length);
    } catch (error) {
      console.error('Error refetching messages:', error);
    }
  }, [user?.id, userId]);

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