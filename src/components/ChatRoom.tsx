import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useBackgroundImage } from "./chat/useBackgroundImage";
import { usePresenceChannel } from "./chat/usePresenceChannel";
import { ChatBackground } from "./chat/ChatBackground";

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
    user,
    refetchMessages
  } = useChatRoom(groupId);
  
  const { toast } = useToast();
  const { userStatus, onlineProfiles } = usePresenceChannel(groupId);
  const { backgroundImage, handleBackgroundChange } = useBackgroundImage(groupId);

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
    <ChatBackground backgroundImage={backgroundImage}>
      <ChatHeader 
        groupName={groupName}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={handleClearMessages}
        userStatus={userStatus}
        onlineProfiles={onlineProfiles}
        onBackgroundChange={handleBackgroundChange}
        backgroundImage={backgroundImage}
        groupId={groupId}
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
    </ChatBackground>
  );
}