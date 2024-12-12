import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { ChatHeader } from "./ChatHeader";
import { usePresence } from "@/hooks/chat/usePresence";
import { usePresenceChannel } from "@/hooks/chat/usePresenceChannel";
import { useChatRoom } from "@/hooks/useChatRoom";
import { Message } from "./types";

export function ChatLayout() {
  const { roomId, groupId } = useParams();
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const { updateTypingStatus } = usePresence(groupId || '');
  const { userStatus } = usePresenceChannel(groupId || '');
  const { messages, handleSendMessage, user } = useChatRoom(groupId || '');

  const handleReply = (message: Message) => {
    setReplyingTo(message);
  };

  return (
    <div className="flex h-screen flex-col bg-dark">
      <ChatHeader 
        isTyping={userStatus.isTyping} 
        onlineCount={userStatus.onlineCount}
        groupName={messages[0]?.group_name || "Chat"}
      />
      
      <div className="flex-1 overflow-y-auto">
        <MessageList
          messages={messages}
          userId={user?.id}
          onReply={handleReply}
        />
      </div>

      <MessageInput
        onSendMessage={handleSendMessage}
        onTyping={updateTypingStatus}
        replyTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />
    </div>
  );
}