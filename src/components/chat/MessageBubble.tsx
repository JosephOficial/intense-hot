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
        "flex max-w-[70%] flex-col space-y-1",
        isOwnMessage ? "ml-auto" : "mr-auto"
      )}
    >
      {!isOwnMessage && message.profile && (
        <div className="flex items-center space-x-2 mb-1">
          <div className="relative">
            <Avatar className="h-6 w-6">
              <AvatarImage src={message.profile.avatar_url || ''} />
              <AvatarFallback>
                {message.profile.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            {message.profile.is_couple && message.profile.partner_avatar_url && (
              <Avatar className="h-6 w-6 absolute -right-3 -bottom-1 border-2 border-dark">
                <AvatarImage src={message.profile.partner_avatar_url} />
                <AvatarFallback>
                  {message.profile.partner_name?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
          
          <span className="text-sm text-gray-400">
            {message.profile.is_couple 
              ? `${message.profile.username || message.profile.full_name} & ${message.profile.partner_name}`
              : (message.profile.username || message.profile.full_name)
            }
          </span>
        </div>
      )}
      
      <div
        className={cn(
          "rounded-lg p-3",
          isOwnMessage
            ? "bg-primary text-white"
            : "bg-dark-lighter text-white"
        )}
      >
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
      </div>
      
      <div className="flex items-center justify-between px-1">
        <span className="text-xs opacity-70">
          {message.timestamp}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="text-gray-400 hover:text-white"
          onClick={onReply}
        >
          <Reply className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}