
import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { FloatingPlayButton } from "./chat/FloatingPlayButton";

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
    isLoading
  } = useChatRoom(groupId);

  const { toast } = useToast();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });

  useEffect(() => {

    const channel = supabase.channel(`room_${groupId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];

        const activeUser = presences.find((presence) =>
          presence.isTyping || presence.isRecording
        );

        if (activeUser) {
          setUserStatus({
            isTyping: activeUser.isTyping || false,
            isRecording: activeUser.isRecording || false
          });
        } else {
          setUserStatus({
            isTyping: false,
            isRecording: false
          });
        }
      })
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`
        },
        (payload) => {
          console.log("[ChatRoom] New message received:", payload.new);
          
          // Only add if it's not from current user (avoid duplicate from optimistic update)
          if (payload.new.user_id !== user?.id) {
            refetchMessages();
          }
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
          refetchMessages();
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await refetchMessages();
        }
      });

    return () => {
      channel.unsubscribe();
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
      console.error('Error clearing messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao limpar mensagens",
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
        onClearMessages={handleClearMessages}
        userStatus={userStatus}
      />

      <ChatRoomContent 
        messages={messages}
        userId={user?.id}
        replyTo={replyTo}
        onReply={setReplyTo}
        onSendMessage={handleSendMessage}
        onCancelReply={() => setReplyTo(null)}
        groupId={groupId}
        isLoading={isLoading}
      />
    </div>
  );
}
