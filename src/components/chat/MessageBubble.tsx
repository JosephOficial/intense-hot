import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
}

export function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  return (
    <div
      className={cn(
        "flex max-w-[70%] flex-col space-y-1",
        isOwnMessage ? "ml-auto" : "mr-auto"
      )}
    >
      <div
        className={cn(
          "rounded-lg p-3",
          isOwnMessage
            ? "bg-primary text-white"
            : "bg-dark-lighter text-white"
        )}
      >
        {message.type === "image" && <ImageMessage message={message} />}
        {message.type === "audio" && <AudioMessage message={message} />}
        {message.type === "text" && <TextMessage message={message} />}
        {message.type === "emoji" && <TextMessage message={message} />}
      </div>
      <span className="text-xs opacity-70 px-1">
        {message.timestamp}
      </span>
    </div>
  );
}