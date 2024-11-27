import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "./types";

interface MessageLoaderProps {
  groupId: string;
  onMessagesLoaded: (messages: Message[]) => void;
  onMessageCountUpdate: (count: number) => void;
}

export function MessageLoader({ groupId, onMessagesLoaded, onMessageCountUpdate }: MessageLoaderProps) {
  const { toast } = useToast();

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*, profiles(*)')
          .eq('group_id', groupId)
          .order('created_at', { ascending: true });

        if (error) throw error;

        const formattedMessages: Message[] = data.map(msg => ({
          id: msg.id,
          content: msg.content || msg.file_url || '',
          sender: msg.user_id,
          timestamp: new Date(msg.created_at).toLocaleTimeString(),
          type: msg.type as Message["type"],
          profile: msg.profiles ? {
            username: msg.profiles.username || '',
            avatar_url: msg.profiles.avatar_url || '',
            full_name: msg.profiles.full_name || ''
          } : undefined,
          replyTo: msg.reply_to
        }));

        onMessagesLoaded(formattedMessages);
        onMessageCountUpdate(formattedMessages.length);
      } catch (error) {
        console.error('Error fetching messages:', error);
        toast({
          title: "Error",
          description: "Failed to load messages",
          variant: "destructive",
        });
      }
    };

    fetchMessages();

    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`,
        },
        (payload) => {
          const newMessage: Message = {
            id: payload.new.id,
            content: payload.new.content || payload.new.file_url || '',
            sender: payload.new.user_id,
            timestamp: new Date(payload.new.created_at).toLocaleTimeString(),
            type: payload.new.type as Message["type"],
            profile: payload.new.profile_data ? {
              username: (payload.new.profile_data as any).username || '',
              avatar_url: (payload.new.profile_data as any).avatar_url || '',
              full_name: (payload.new.profile_data as any).full_name || ''
            } : undefined,
            replyTo: payload.new.reply_to
          };
          
          onMessagesLoaded([...Array.from(onMessagesLoaded as unknown as Message[]), newMessage]);
          onMessageCountUpdate(onMessageCountUpdate as unknown as number + 1);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId]);

  return null;
}