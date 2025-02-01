import { Message } from "./types";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
  isDirectChat?: boolean;
}

export function MessageList({ messages, userId, onReply, isDirectChat }: MessageListProps) {
  // Create a reversed copy of the messages array
  const reversedMessages = [...messages].reverse();

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-1 mt-16 mb-20 flex flex-col-reverse">
      {reversedMessages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isOwnMessage={message.sender === userId}
          onReply={() => onReply(message)}
          isDirectChat={isDirectChat}
        />
      ))}
    </div>
  );
}