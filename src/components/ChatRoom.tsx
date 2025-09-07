import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { FloatingPlayButton } from "./chat/FloatingPlayButton";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "./chat/types";

interface ChatRoomProps {
  groupId: string;
  groupName: string;
}

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
}

interface PresenceState {
  presence_ref: string;
  user_id: string;
  online_at: string;
  isTyping: boolean;
  isRecording: boolean;
}

export function ChatRoom({ groupId, groupName }: ChatRoomProps) {
  const {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages,
    isLoading,
    setMessages,
    setMessageCount
  } = useChatRoom(groupId);

  const { toast } = useToast();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });

  // Real-time subscription for messages and presence
  useEffect(() => {
    console.log("[ChatRoom] Setting up subscriptions for groupId:", groupId);
    
    if (!groupId) return;

    const presenceChannel = supabase.channel(`room_presence_${groupId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];

        const activeUser = presences.find((presence) =>
          presence.isTyping || presence.isRecording
        );

        if (activeUser) {
          setUserStatus({
            isTyping: activeUser.isTyping,
            isRecording: activeUser.isRecording
          });
        } else {
          setUserStatus({
            isTyping: false,
            isRecording: false
          });
        }
      })
      .subscribe();

    // Real-time subscription for new messages  
    const messagesChannel = supabase
      .channel(`room_messages_${groupId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public', 
          table: 'messages',
          filter: `group_id=eq.${groupId}`
        },
        (payload) => {
          console.log("[ChatRoom] New message received via real-time:", payload.new);
          
          const newMessage: Message = {
            id: payload.new.id,
            content: payload.new.content || payload.new.file_url || '',
            sender: payload.new.user_id,
            timestamp: new Date(payload.new.created_at).toISOString(),
            type: payload.new.type as Message["type"],
            profile: typeof payload.new.profile_data === 'string' 
              ? JSON.parse(payload.new.profile_data) 
              : payload.new.profile_data,
            replyTo: payload.new.reply_to
          };

          // Update messages state directly  
          setMessages((prev: Message[]) => {
            const exists = prev.some(msg => msg.id === newMessage.id);
            if (exists) return prev;
            const updated = [...prev, newMessage];
            setMessageCount(updated.length);
            console.log("[ChatRoom] Added new message, total:", updated.length);
            return updated;
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`
        },
        () => {
          console.log("[ChatRoom] Messages deleted, refetching...");
          refetchMessages();
        }
      )
      .subscribe();

    return () => {
      console.log("[ChatRoom] Cleaning up subscriptions for groupId:", groupId);
      supabase.removeChannel(presenceChannel);
      supabase.removeChannel(messagesChannel);
    };
  }, [groupId, refetchMessages]);

  const handleClearMessages = async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('group_id', groupId);

      if (error) throw error;

      await refetchMessages();

      toast({
        title: "Sucesso",
        description: "Todas as mensagens foram apagadas",
      });
    } catch (error) {
      console.error("Error clearing messages:", error);
      toast({
        title: "Erro",
        description: "Falha ao apagar mensagens",
        variant: "destructive",
      });
    }
  };

  const handleReply = (message: Message) => {
    setReplyTo(message);
  };

  const handleCancelReply = () => {
    setReplyTo(null);
  };

  return (
    <div className="flex flex-col h-screen">
      <ChatHeader
        groupName={groupName}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={handleClearMessages}
        userStatus={userStatus}
      />
      <ChatRoomContent
        messages={messages}
        userId={user?.id}
        replyTo={replyTo}
        onReply={handleReply}
        onSendMessage={handleSendMessage}
        onCancelReply={handleCancelReply}
        groupId={groupId}
        isLoading={isLoading}
      />
      <FloatingPlayButton />
    </div>
  );
}