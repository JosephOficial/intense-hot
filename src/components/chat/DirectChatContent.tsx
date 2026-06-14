import { memo } from "react";
import { Message } from "./types";
import { OptimizedMessageList } from "./OptimizedMessageList";
import { ChatInput } from "./ChatInput";

interface DirectChatContentProps {
  messages: Message[];
  userId?: string;
  onSendMessage: (content: string, type: string, fileUrl?: string) => Promise<void>;
}

export const DirectChatContent = memo(function DirectChatContent({ 
  messages, 
  userId, 
  onSendMessage 
}: DirectChatContentProps) {
  return (
    <>
      <OptimizedMessageList 
        messages={messages}
        userId={userId}
        onReply={() => {}}
        scope="direct"
      />

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        <ChatInput
          groupId={userId || ""}
          onSendMessage={onSendMessage}
        />
      </div>
    </>
  );
});
