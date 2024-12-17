import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ChatRoomProps {
  groupId: string;
  groupName: string;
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