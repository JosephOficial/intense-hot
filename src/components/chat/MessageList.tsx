import { Message } from "./types";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
}

export function MessageList({ messages, userId, onReply }: MessageListProps) {
  // Create a reversed copy of the messages array
  const reversedMessages = [...messages].reverse();

  return (
    <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2 bg-[#0B141B] flex flex-col-reverse">
      {reversedMessages.map((message) => (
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