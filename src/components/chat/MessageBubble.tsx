import { cn } from "@/lib/utils";
import { Message } from "./types";
import { TextMessage } from "./TextMessage";
import { ImageMessage } from "./ImageMessage";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, CheckCheck } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
  isDirectChat?: boolean;
}

export function MessageBubble({ 
  message, 
  isOwnMessage, 
  onReply,
  isDirectChat 
}: MessageBubbleProps) {
  const renderMessageContent = () => {
    switch (message.type) {
      case "text":
      case "emoji":
        return <TextMessage message={message} />;
      case "image":
        return <ImageMessage message={message} />;
      default:
        return null;
    }
  };

  const renderMessageStatus = () => {
    if (!isDirectChat || !isOwnMessage) return null;
    
    return (
      <div className="flex items-center text-xs text-gray-400 mt-1">
        {message.read ? (
          <CheckCheck className="h-4 w-4 text-primary" />
        ) : (
          <Check className="h-4 w-4" />
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        "flex items-start gap-2 group",
        isOwnMessage && "flex-row-reverse"
      )}
    >
      <Avatar className="h-8 w-8 mt-1">
        <AvatarImage src={message.profile?.avatar_url} />
        <AvatarFallback>
          {message.profile?.full_name?.[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          "rounded-lg px-3 py-2 max-w-[70%]",
          isOwnMessage
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        )}
      >
        {!isOwnMessage && message.profile?.full_name && (
          <p className="text-xs font-medium mb-1">
            {message.profile.full_name}
          </p>
        )}
        {renderMessageContent()}
        {renderMessageStatus()}
      </div>
    </div>
  );
}