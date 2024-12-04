import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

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
    user
  } = useChatRoom(groupId);
  
  const { toast } = useToast();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });

  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`);

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];
        
        // Find the first user that is either typing or recording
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
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [groupId]);

  const handleClearMessages = async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('group_id', groupId);

      if (error) throw error;
      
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
      />
    </div>
  );
}