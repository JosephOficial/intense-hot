import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { ChatHeader } from "./ChatHeader";
import { usePresence } from "@/hooks/chat/usePresence";
import { usePresenceChannel } from "@/hooks/chat/usePresenceChannel";
import { useChatRoom } from "@/hooks/useChatRoom";
import { Message, DirectMessage } from "./types";
import { User } from "@supabase/supabase-js";

interface ChatLayoutProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  directMessages: DirectMessage[];
  selectedChat: string | null;
  onChatSelect: (chatId: string) => void;
  onSendMessage: (content: string, type?: string) => void;
  messages: Message[];
  currentUser: User | null;
}

export function ChatLayout({
  searchQuery,
  onSearchChange,
  directMessages,
  selectedChat,
  onChatSelect,
  onSendMessage,
  messages: externalMessages,
  currentUser
}: ChatLayoutProps) {
  const { roomId, groupId } = useParams();
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const { updateTypingStatus } = usePresence(groupId || '');
  const { userStatus } = usePresenceChannel(groupId || '');
  const [groupName, setGroupName] = useState("Chat");

  useEffect(() => {
    if (externalMessages.length > 0 && externalMessages[0].metadata?.group_name) {
      setGroupName(externalMessages[0].metadata.group_name);
    }
  }, [externalMessages]);

  const handleReply = (message: Message) => {
    setReplyingTo(message);
  };

  return (
    <div className="flex h-screen flex-col bg-dark">
      <ChatHeader 
        isTyping={userStatus.isTyping} 
        onlineCount={userStatus.onlineCount}
        groupName={groupName}
      />
      
      <div className="flex-1 overflow-y-auto">
        <MessageList
          messages={externalMessages}
          userId={currentUser?.id}
          onReply={handleReply}
        />
      </div>

      <MessageInput
        onSendMessage={onSendMessage}
        onTyping={updateTypingStatus}
        replyTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />
    </div>
  );
}