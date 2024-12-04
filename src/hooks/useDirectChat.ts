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

      // First check if the user exists in auth.users
      const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);
      
      if (userError || !userData) {
        setError(new Error("User not found"));
        return;
      }
      
      const { data, error } = await supabase
        .from('profiles')
        .select()
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile doesn't exist yet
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
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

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
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const sendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user || !userId) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select()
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
          profile_data: profile || null,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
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
    error
  };
}