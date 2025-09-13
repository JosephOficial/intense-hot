
import { Message } from "./types";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";

interface ChatRoomContentProps {
  messages: Message[];
  userId?: string;
  replyTo: Message | null;
  onReply: (message: Message) => void;
  onSendMessage: (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => Promise<void>;
  onCancelReply: () => void;
  groupId: string;
  isLoading?: boolean;
}

export function ChatRoomContent({
  messages,
  userId,
  replyTo,
  onReply,
  onSendMessage,
  onCancelReply,
  groupId,
  isLoading = false
}: ChatRoomContentProps) {
  console.log("[ChatRoomContent] Rendering with messages:", messages?.length || 0);
  
  return (
    <div className="flex flex-col h-screen pt-36">
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-white">Carregando mensagens...</div>
        </div>
      ) : (
        <MessageList 
          messages={messages}
          userId={userId}
          onReply={onReply}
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
}
