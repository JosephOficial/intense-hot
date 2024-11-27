import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "./ui/use-toast";
import { Message } from "./chat/types";
import { ChatInput } from "./chat/ChatInput";
import { ChatHeader } from "./chat/ChatHeader";
import { MessageList } from "./chat/MessageList";
import { Button } from "./ui/button";

interface ChatRoomProps {
  groupId: string;
  groupName: string;
}

export function ChatRoom({ groupId, groupName }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const user = useUser();
  const { toast } = useToast();

  useEffect(() => {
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
            profile: payload.new.profile_data,
            replyTo: payload.new.reply_to
          };
          setMessages((prev) => [...prev, newMessage]);
          setMessageCount(prev => prev + 1);
        }
      )
      .subscribe();

    // Track online presence
    const presenceChannel = supabase.channel('online_users')
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const online = new Set(Object.keys(state));
        setOnlineUsers(online);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && user) {
          await presenceChannel.track({ user_id: user.id });
        }
      });

    fetchMessages();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(presenceChannel);
    };
  }, [groupId]);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // For each message, fetch the profile data
      const messagesWithProfiles = await Promise.all(
        data.map(async (msg) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', msg.user_id)
            .single();

          return {
            id: msg.id,
            content: msg.content || msg.file_url || '',
            sender: msg.user_id,
            timestamp: new Date(msg.created_at).toLocaleTimeString(),
            type: msg.type as Message["type"],
            profile: profileData,
            replyTo: msg.reply_to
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

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const { error } = await supabase
        .from('messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          group_id: groupId,
          room_id: '1',
          user_id: user.id,
          type,
          profile_data: profile,
          reply_to: replyTo?.id || null
        });

      if (error) throw error;
      setReplyTo(null);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex h-screen flex-col bg-dark">
      <ChatHeader 
        groupName={groupName}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={async () => {
          try {
            const { error } = await supabase
              .from('messages')
              .delete()
              .eq('group_id', groupId);

            if (error) throw error;
            
            setMessages([]);
            setMessageCount(0);
            
            toast({
              title: "Success",
              description: "All messages have been cleared",
            });
          } catch (error) {
            console.error('Error clearing messages:', error);
            toast({
              title: "Error",
              description: "Failed to clear messages",
              variant: "destructive",
            });
          }
        }}
      />

      <MessageList 
        messages={messages}
        userId={user?.id}
        onReply={setReplyTo}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        {replyTo && (
          <div className="mb-2 p-2 bg-dark rounded-lg flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Replying to: {replyTo.content.substring(0, 50)}...
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReplyTo(null)}
            >
              Cancel
            </Button>
          </div>
        )}
        <ChatInput
          groupId={groupId}
          onSendMessage={handleSendMessage}
          replyTo={replyTo}
        />
      </div>
    </div>
  );
}