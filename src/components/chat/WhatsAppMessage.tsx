import { useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Check, CheckCheck, Download, Play, Image as ImageIcon } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Message {
  id: string;
  content: string;
  sender_id: string;
  created_at: string;
  type: string;
  file_url?: string;
  profile_data: {
    full_name: string;
    avatar_url: string;
  };
}

interface WhatsAppMessageProps {
  message: Message;
  isOwn: boolean;
  shouldShowTail: boolean;
  isFirstInGroup: boolean;
}

export function WhatsAppMessage({ 
  message, 
  isOwn, 
  shouldShowTail, 
  isFirstInGroup 
}: WhatsAppMessageProps) {
  const [imageError, setImageError] = useState(false);

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: ptBR });
  };

  const renderMessageContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="max-w-sm">
            {message.file_url && !imageError ? (
              <div className="relative rounded-lg overflow-hidden">
                <img
                  src={message.file_url}
                  alt="Imagem compartilhada"
                  className="w-full h-auto max-h-64 object-cover"
                  onError={() => setImageError(true)}
                />
                <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                  <ImageIcon className="w-8 h-8 text-white" />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
                <div className="flex-1">
                  <p className="font-medium">Imagem</p>
                  <p className="text-sm text-muted-foreground">Não foi possível carregar</p>
                </div>
              </div>
            )}
            {message.content && (
              <p className="mt-2 text-sm">{message.content}</p>
            )}
          </div>
        );

      case 'audio':
        return (
          <div className="flex items-center gap-3 min-w-48">
            <button className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors">
              <Play className="w-5 h-5 text-primary" />
            </button>
            <div className="flex-1">
              <div className="h-6 bg-muted/20 rounded-full flex items-center px-2">
                <div className="w-full h-1 bg-muted/40 rounded-full overflow-hidden">
                  <div className="w-0 h-full bg-primary rounded-full"></div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">0:00</p>
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg max-w-sm">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Download className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">Arquivo</p>
              <p className="text-sm text-muted-foreground">Toque para baixar</p>
            </div>
          </div>
        );

      default:
        return (
          <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {message.content}
          </div>
        );
    }
  };

  return (
    <div className={`flex gap-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      {/* Avatar for incoming messages (first in group) */}
      {!isOwn && isFirstInGroup && (
        <Avatar className="w-8 h-8 mt-auto">
          <AvatarImage src={message.profile_data.avatar_url} />
          <AvatarFallback className="text-xs bg-primary/20 text-primary">
            {message.profile_data.full_name?.[0]?.toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Spacer for grouped messages */}
      {!isOwn && !isFirstInGroup && <div className="w-8" />}

      {/* Message bubble */}
      <div 
        className={`
          max-w-xs md:max-w-md p-3 rounded-lg relative
          ${isOwn 
            ? `whatsapp-message-out ${shouldShowTail ? 'whatsapp-message-tail-out' : ''}`
            : `whatsapp-message-in ${shouldShowTail ? 'whatsapp-message-tail-in' : ''}`
          }
          ${!shouldShowTail ? (isOwn ? 'rounded-br-lg' : 'rounded-bl-lg') : ''}
        `}
      >
        {/* Sender name for incoming group messages */}
        {!isOwn && isFirstInGroup && (
          <p className="text-xs font-medium text-primary mb-1">
            {message.profile_data.full_name}
          </p>
        )}

        {/* Message content */}
        {renderMessageContent()}

        {/* Time and status */}
        <div className={`flex items-center gap-1 mt-1 ${message.type === 'text' ? 'justify-end' : 'justify-end'}`}>
          <span className={`text-xs ${isOwn ? 'text-white/70' : 'text-muted-foreground'}`}>
            {formatTime(message.created_at)}
          </span>
          
          {/* Status ticks for own messages */}
          {isOwn && (
            <div className="flex-shrink-0">
              <CheckCheck className={`w-4 h-4 ${isOwn ? 'text-white/70' : 'text-muted-foreground'}`} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}