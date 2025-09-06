import { Message } from "./types";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";

interface DirectChatContentProps {
  messages: Message[];
  userId?: string;
  onSendMessage: (content: string, type: string, fileUrl?: string) => Promise<void>;
}

export function DirectChatContent({ 
  messages, 
  userId, 
  onSendMessage 
}: DirectChatContentProps) {
  return (
    <>
      <MessageList 
        messages={messages}
        userId={userId}
        onReply={() => {}}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        <ChatInput
          groupId={userId || ""}
          onSendMessage={onSendMessage}
        />
      </div>
    </>
  );
}