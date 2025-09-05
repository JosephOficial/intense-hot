import { Message } from "./types";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";

interface ChatRoomContentProps {
  messages: Message[];
  userId?: string;
  replyTo: Message | null;
  onReply: (message: Message) => void;
  onSendMessage: (content: string, type: string, fileUrl?: string) => Promise<void>;
  onCancelReply: () => void;
  groupId: string;
}

export function ChatRoomContent({
  messages,
  userId,
  replyTo,
  onReply,
  onSendMessage,
  onCancelReply,
  groupId
}: ChatRoomContentProps) {
  return (
    <div className="flex flex-col h-screen pt-48">
      <MessageList 
        messages={messages}
        userId={userId}
        onReply={onReply}
      />

      <ChatInput
        groupId={groupId}
        onSendMessage={onSendMessage}
        replyTo={replyTo}
        onCancelReply={onCancelReply}
      />
    </div>
  );
}