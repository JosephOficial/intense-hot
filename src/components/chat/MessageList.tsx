import { Message } from "./types";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
}

export function MessageList({ messages, userId, onReply }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-1 mt-16 mb-20">
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isOwnMessage={message.sender === userId}
          onReply={() => onReply(message)}
        />
      ))}
    </div>
  );
}