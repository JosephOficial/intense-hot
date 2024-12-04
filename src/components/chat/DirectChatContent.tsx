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
    <div className="pb-32"> {/* Added padding bottom to account for both ChatInput and BottomNav */}
      <MessageList 
        messages={messages}
        userId={userId}
        onReply={() => {}}
      />

      <div className="fixed bottom-16 left-0 right-0 bg-dark-lighter p-4"> {/* Adjusted bottom position */}
        <ChatInput
          groupId={userId || ""}
          onSendMessage={onSendMessage}
        />
      </div>
    </div>
  );
}