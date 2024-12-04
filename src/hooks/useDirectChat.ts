import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useMessages } from "./chat/useMessages";
import { usePresence } from "./chat/usePresence";
import { useMessageSubscription } from "./chat/useMessageSubscription";

export function useDirectChat(userId: string | undefined) {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const user = useUser();
  const { toast } = useToast();

  const { messages, setMessages, messageCount, setMessageCount, fetchMessages } = useMessages({
    tableName: 'direct_messages',
    conditions: { 
      userId: user?.id,
      partnerId: userId
    }
  });

  const { onlineUsers } = usePresence('online_users');

  useMessageSubscription({
    tableName: 'direct_messages',
    conditions: { 
      userId: user?.id,
      partnerId: userId
    },
    onNewMessage: (newMessage) => {
      setMessages(prev => [...prev, newMessage]);
      setMessageCount(prev => prev + 1);
    },
    onDeleteMessages: () => {
      setMessages([]);
      setMessageCount(0);
    }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;

      try {
        // Changed from single() to select() and handling the first result
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId);

        if (error) throw error;
        
        // Set the first profile found or null if none exists
        setProfile(data && data.length > 0 ? data[0] : null);
      } catch (error) {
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

    fetchProfile();
  }, [userId, toast]);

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