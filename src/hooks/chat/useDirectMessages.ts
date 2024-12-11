import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { User } from "@supabase/auth-helpers-react";

export interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string | null;
  created_at: string;
  profile_data: {
    full_name: string;
    avatar_url: string;
  };
  read_at: string | null;
  file_url: string | null;
  type: string;
  group_name: string | null;
  group_image_url: string | null;
  is_group: boolean;
  last_message: string | null;
  last_message_time: string | null;
}

export function useDirectMessages(user: User | null) {
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (!user) return;

    const fetchDirectMessages = async () => {
      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching direct messages:', error);
        toast({
          title: "Erro",
          description: "Falha ao carregar mensagens diretas",
          variant: "destructive",
        });
        return;
      }

      const transformedData: DirectMessage[] = data.map((msg: any) => ({
        ...msg,
        profile_data: {
          full_name: msg.profile_data?.full_name || 'Unknown',
          avatar_url: msg.profile_data?.avatar_url || null
        }
      }));

      setDirectMessages(transformedData);
    };

    fetchDirectMessages();

    const channel = supabase
      .channel('direct_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'direct_messages',
          filter: `or(sender_id=eq.${user.id},receiver_id=eq.${user.id})`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as any;
            const transformedMessage: DirectMessage = {
              ...newMessage,
              profile_data: {
                full_name: newMessage.profile_data?.full_name || 'Unknown',
                avatar_url: newMessage.profile_data?.avatar_url || null
              }
            };
            setDirectMessages(prev => [transformedMessage, ...prev]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  return { directMessages };
}