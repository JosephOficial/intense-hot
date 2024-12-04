import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { Reply, Heart } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
}

export function MessageBubble({ message, isOwnMessage, onReply }: MessageBubbleProps) {
  const navigate = useNavigate();

  const handleProfileClick = () => {
    if (message.profile?.user_id) {
      navigate(`/perfil/${message.profile.user_id}`);
    }
  };

  return (
    <div
      className={cn(
        "flex w-full items-start space-x-2 mb-4",
        isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row"
      )}
    >
      <div 
        className="relative flex-shrink-0 cursor-pointer" 
        onClick={handleProfileClick}
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.profile?.avatar_url || ''} />
          <AvatarFallback>
            {message.profile?.full_name?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {message.profile?.is_couple && message.profile?.partner_avatar_url && (
          <div className="absolute -right-1 -bottom-1">
            <Avatar className="h-8 w-8 border-2 border-dark">
              <AvatarImage src={message.profile.partner_avatar_url} />
              <AvatarFallback>
                {message.profile.partner_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <Heart className="absolute -bottom-1 -right-1 h-3 w-3 text-red-500 fill-red-500" />
          </div>
        )}
      </div>

      <div className={cn(
        "flex max-w-[70%] flex-col",
        isOwnMessage ? "items-end" : "items-start"
      )}>
        <div className={cn(
          "rounded-2xl px-3 py-2",
          isOwnMessage ? "bg-primary text-white" : "bg-dark-lighter text-white"
        )}>
          {message.replyTo && (
            <div className="mb-1 rounded bg-black/20 px-2 py-1 text-sm">
              <span className="text-xs text-gray-400">Resposta para:</span>
              <p className="truncate">{message.content}</p>
            </div>
          )}
          
          {message.type === "image" && <ImageMessage message={message} />}
          {message.type === "audio" && <AudioMessage message={message} />}
          {(message.type === "text" || message.type === "emoji") && (
            <TextMessage message={message} />
          )}
          
          <span className="ml-2 text-xs opacity-70 float-right">
            {message.timestamp}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-white -mt-2"
          onClick={onReply}
        >
          <Reply className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}