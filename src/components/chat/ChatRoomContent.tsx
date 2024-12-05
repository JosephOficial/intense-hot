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
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto">
        <MessageList 
          messages={messages}
          userId={userId}
          onReply={onReply}
        />
      </div>

      <div className="bg-dark-lighter p-4 border-t border-gray-800">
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
    </div>
  );
}