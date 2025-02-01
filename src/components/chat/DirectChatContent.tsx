import { Message } from "./types";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { MediaUploadHandler } from "./MediaUploadHandler";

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
        isDirectChat={true}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        <div className="flex gap-2">
          <MediaUploadHandler
            groupId={userId || ""}
            onSendMessage={onSendMessage}
          />
          <ChatInput
            groupId={userId || ""}
            onSendMessage={onSendMessage}
          />
        </div>
      </div>
    </>
  );
}