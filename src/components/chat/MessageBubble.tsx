import { Message } from "./types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: () => void;
}

export function MessageBubble({ message, isOwnMessage, onReply }: MessageBubbleProps) {
  const navigate = useNavigate();

  const handleAvatarClick = () => {
    if (message.profile?.user_id) {
      navigate(`/chat/direct/${message.profile.user_id}`);
    }
  };

  return (
    <div className={`flex items-start gap-2 ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}>
      <div 
        onClick={handleAvatarClick}
        className="cursor-pointer hover:opacity-80 transition-opacity"
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={message.profile?.avatar_url} />
          <AvatarFallback>
            {message.profile?.full_name?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
      </div>

      <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">
            {message.profile?.full_name || "Usuário"}
          </span>
          <span className="text-xs text-gray-500">
            {formatDistanceToNow(new Date(message.timestamp), {
              addSuffix: true,
              locale: ptBR
            })}
          </span>
        </div>

        <div 
          className={`max-w-[80%] rounded-lg p-2 ${
            isOwnMessage 
              ? 'bg-primary text-white' 
              : 'bg-dark-lighter text-white'
          }`}
          onClick={onReply}
        >
          {message.type === 'text' && <p>{message.content}</p>}
          {message.type === 'image' && (
            <img 
              src={message.content} 
              alt="Message attachment" 
              className="max-w-xs rounded"
            />
          )}
          {message.type === 'audio' && (
            <audio controls className="max-w-xs">
              <source src={message.content} type="audio/webm" />
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
      </div>
    </div>
  );
}