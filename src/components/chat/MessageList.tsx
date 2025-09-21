import { memo, useMemo } from "react";
import { Message } from "./types";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
}

export const MessageList = memo(function MessageList({ messages, userId, onReply }: MessageListProps) {
  // Memoize reversed messages to prevent array recreation on every render
  const reversedMessages = useMemo(() => [...messages].reverse(), [messages]);

  return (
    <div 
      className="flex-1 overflow-y-auto p-4 space-y-1 mt-16 mb-20 flex flex-col-reverse"
      style={{
        background: "linear-gradient(to bottom, hsl(217, 33%, 12%), hsl(217, 33%, 8%))"
      }}
    >
      {reversedMessages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isOwnMessage={message.sender === userId}
          onReply={onReply}
          currentUserId={userId}
        />
      ))}
    </div>
  );
});