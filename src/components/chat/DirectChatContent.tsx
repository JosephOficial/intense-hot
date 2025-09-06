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
    <div className="flex flex-col h-screen bg-[#0B141B]">
      <div className="flex-1 pt-16 pb-20">
        <MessageList 
          messages={messages}
          userId={userId}
          onReply={() => {}}
        />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#1F2C34] border-t border-[#2A3942] p-3">
        <ChatInput
          groupId={userId || ""}
          onSendMessage={onSendMessage}
        />
      </div>
    </div>
  );
}