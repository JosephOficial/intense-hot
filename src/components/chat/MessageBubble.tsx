import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { Reply } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
}

export function MessageBubble({ message, isOwnMessage, onReply }: MessageBubbleProps) {
  return (
    <div
      className={cn(
        "flex w-full gap-2",
        isOwnMessage ? "flex-row-reverse" : "flex-row"
      )}
    >
      {!isOwnMessage && message.profile && (
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarImage src={message.profile.avatar_url || ''} />
          <AvatarFallback>
            {message.profile.username?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={cn(
        "flex max-w-[70%] flex-col space-y-1",
        isOwnMessage ? "items-end" : "items-start"
      )}>
        {!isOwnMessage && message.profile && (
          <span className="text-sm font-medium text-primary">
            {message.profile.is_couple 
              ? `${message.profile.username || message.profile.full_name} & ${message.profile.partner_name}`
              : (message.profile.username || message.profile.full_name)
            }
          </span>
        )}
        
        <div className={cn(
          "rounded-2xl px-4 py-2 relative group",
          isOwnMessage
            ? "bg-primary text-white rounded-tr-none"
            : "bg-dark-lighter text-white rounded-tl-none"
        )}>
          {message.replyTo && (
            <div className="mb-2 p-2 bg-black/20 rounded text-sm">
              <span className="text-xs text-gray-400">Reply to:</span>
              <p className="truncate">{message.content}</p>
            </div>
          )}
          
          {message.type === "image" && <ImageMessage message={message} />}
          {message.type === "audio" && <AudioMessage message={message} />}
          {message.type === "text" && <TextMessage message={message} />}
          {message.type === "emoji" && <TextMessage message={message} />}
          
          <div className={cn(
            "flex items-center gap-1 text-xs",
            isOwnMessage ? "text-white/70" : "text-gray-400",
            "absolute bottom-1 right-2"
          )}>
            <span>{message.timestamp}</span>
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity",
            isOwnMessage ? "-translate-x-2" : "translate-x-2"
          )}
          onClick={onReply}
        >
          <Reply className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}