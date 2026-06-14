import { memo } from "react";
import { Message } from "./types";
import { OptimizedMessageList } from "./OptimizedMessageList";
import { ChatInput } from "./ChatInput";
import type { MessageScope } from "@/hooks/chat/useMessageActions";

interface ChatRoomContentProps {
  messages: Message[];
  userId?: string;
  replyTo: Message | null;
  onReply: (message: Message) => void;
  onSendMessage: (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => Promise<void>;
  onCancelReply: () => void;
  groupId: string;
  isLoading?: boolean;
  scope?: MessageScope;
}

export const ChatRoomContent = memo(function ChatRoomContent({
  messages,
  userId,
  replyTo,
  onReply,
  onSendMessage,
  onCancelReply,
  groupId,
  isLoading = false,
  scope = "room"
}: ChatRoomContentProps) {
  return (
    <div className="flex flex-col h-screen pt-36">
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-white">Carregando mensagens...</div>
        </div>
      ) : (
        <OptimizedMessageList 
          messages={messages}
          userId={userId}
          onReply={onReply}
          scope={scope}
        />
      )}

      <ChatInput
        groupId={groupId}
        onSendMessage={onSendMessage}
        replyTo={replyTo}
        onCancelReply={onCancelReply}
      />
    </div>
  );
});
