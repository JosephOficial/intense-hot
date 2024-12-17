import { Message } from "./types";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { Button } from "../ui/button";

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
    <>
      <MessageList 
        messages={messages}
        userId={userId}
        onReply={onReply}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        {replyTo && (
          <div className="mb-2 p-2 bg-dark rounded-lg flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Replying to: {replyTo.content.substring(0, 50)}...
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancelReply}
            >
              Cancel
            </Button>
          </div>
        )}
        <ChatInput
          groupId={groupId}
          onSendMessage={onSendMessage}
          replyTo={replyTo}
        />
      </div>
    </>
  );
}