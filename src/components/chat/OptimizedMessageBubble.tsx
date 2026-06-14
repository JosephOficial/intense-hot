import { memo, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { MessageContent } from "./MessageContent";
import { MessageStatus } from "./MessageStatus";
import { Reply, Shield } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";
import { MessageActionsMenu } from "./MessageActionsMenu";
import type { MessageScope } from "@/hooks/chat/useMessageActions";

interface OptimizedMessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: (message: Message) => void;
  currentUserId?: string;
  isAdmin?: boolean;
  adminLineColor?: string;
  adminTextColor?: string;
  onToggleSticker?: () => void;
  isStickerSaved?: boolean;
  isPending?: boolean;
  scope?: MessageScope;
}

// Componente separado para timestamp - evita re-renders
const MessageTimestamp = memo(function MessageTimestamp({ 
  timestamp, 
  isOwnMessage, 
  deliveryStatus 
}: { 
  timestamp: string; 
  isOwnMessage: boolean; 
  deliveryStatus?: string;
}) {
  const formattedTime = useMemo(() => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  }, [timestamp]);

  const status = deliveryStatus as "sent" | "delivered" | "read" | undefined;
  
  return (
    <div className={cn(
      "flex items-center gap-1 text-xs opacity-70",
      isOwnMessage ? "justify-end" : "justify-start"
    )}>
      <span>{formattedTime}</span>
      {isOwnMessage && (
        <MessageStatus status={status || 'sent'} className="ml-1" />
      )}
    </div>
  );
});

// Componente para mensagem reply
const ReplyPreview = memo(function ReplyPreview({ 
  replyTo, 
  borderColor 
}: { 
  replyTo: Message["replyTo"]; 
  borderColor?: string;
}) {
  if (!replyTo) return null;
  
  return (
    <div 
      className="mb-2 rounded-lg bg-black/20 px-3 py-2 text-sm border-l-2"
      style={{ borderColor: borderColor || 'rgba(255,255,255,0.3)' }}
    >
      <span className="text-xs opacity-70">Resposta para:</span>
      <p className="truncate font-medium">{replyTo.content}</p>
    </div>
  );
});

export const OptimizedMessageBubble = memo(function OptimizedMessageBubble({ 
  message, 
  isOwnMessage, 
  onReply, 
  currentUserId, 
  isAdmin = false,
  adminLineColor = '#ff0000',
  adminTextColor = '#ffffff',
  onToggleSticker,
  isStickerSaved = false,
  isPending = false,
  scope = "room"
}: OptimizedMessageBubbleProps) {
  const navigate = useNavigate();

  const handleProfileClick = useCallback(() => {
    if (!message.profile?.user_id) return;
    navigate(`/perfil/${message.profile.user_id}`);
  }, [message.profile?.user_id, navigate]);

  const handleReply = useCallback(() => {
    onReply(message);
  }, [onReply, message]);

  // Admin message layout
  if (isAdmin) {
    const adminStyle = {
      '--admin-line-color': adminLineColor,
      '--admin-text-color': adminTextColor,
    } as React.CSSProperties;

    return (
      <div className="admin-message-wrapper" style={adminStyle}>
        <div className="admin-neon-line w-full mb-3" />
        
        <div className="admin-message-content">
          <div className="relative flex-shrink-0 mb-2">
            <Avatar 
              className="h-10 w-10 cursor-pointer hover:opacity-90 transition-opacity"
              onClick={handleProfileClick}
            >
              <AvatarImage src={message.profile?.avatar_url || ''} loading="lazy" />
              <AvatarFallback className="text-sm">
                {message.profile?.full_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 admin-badge rounded-full p-0.5">
              <Shield className="h-3 w-3 text-white" />
            </div>
          </div>

          <span 
            className="text-sm font-bold mb-2 cursor-pointer hover:underline flex items-center gap-1 admin-text-glow"
            style={{ color: adminLineColor }}
            onClick={handleProfileClick}
          >
            <Shield className="h-4 w-4" style={{ color: adminLineColor }} />
            {message.profile?.full_name || 'Anonymous'}
            <span 
              className="text-[10px] font-bold ml-1 px-1.5 py-0.5 rounded"
              style={{ backgroundColor: adminLineColor, color: '#fff' }}
            >
              ADM
            </span>
          </span>
          
          <div className={cn(
            "relative px-4 py-3 shadow-lg rounded-2xl admin-bubble",
            "bg-chat-bubble-other text-chat-bubble-text-other"
          )}>
            <ReplyPreview replyTo={message.replyTo} borderColor={adminLineColor} />
            
            <div className={cn("mb-1", (message.type === "text" || message.type === "emoji") && "admin-text-glow")}>
              <MessageContent 
                message={message} 
                currentUserId={currentUserId}
                isOwnMessage={isOwnMessage}
              />
            </div>
            
            <MessageTimestamp 
              timestamp={message.timestamp} 
              isOwnMessage={isOwnMessage}
              deliveryStatus={message.delivery_status}
            />
          </div>
        </div>
        
        <div className="admin-neon-line w-full mt-3" />
      </div>
    );
  }

  // Normal message
  return (
    <div className={cn(
      "flex w-full items-end space-x-2 mb-3 group animate-message-in",
      isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row"
    )}>
      <Avatar 
        className="h-8 w-8 cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0 mb-1"
        onClick={handleProfileClick}
      >
        <AvatarImage src={message.profile?.avatar_url || ''} loading="lazy" />
        <AvatarFallback className="text-xs">
          {message.profile?.full_name?.[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className={cn(
        "flex max-w-[75%] flex-col relative",
        isOwnMessage ? "items-end" : "items-start"
      )}>
        <div
          className="absolute -top-8 z-10 flex items-center gap-1"
          style={{ [isOwnMessage ? 'left' : 'right']: '0' }}
        >
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
            onClick={handleReply}
          >
            <Reply className="h-3 w-3" />
          </Button>
          <MessageActionsMenu
            message={message}
            isOwnMessage={isOwnMessage}
            scope={scope}
            onReply={onReply}
          />
        </div>

        <span 
          className={cn(
            "text-xs font-medium mb-1 cursor-pointer hover:underline px-2",
            isOwnMessage ? "text-chat-bubble-text-own" : "text-chat-active"
          )}
          onClick={handleProfileClick}
        >
          {message.profile?.full_name || 'Anonymous'}
        </span>
        
        <div className={cn(
          "relative px-3 py-2 shadow-lg transition-all duration-200 hover:shadow-xl",
          isOwnMessage 
            ? "bg-chat-bubble-own text-chat-bubble-text-own rounded-2xl rounded-br-md" 
            : "bg-chat-bubble-other text-chat-bubble-text-other rounded-2xl rounded-bl-md"
        )}>
          <ReplyPreview replyTo={message.replyTo} />
          
          <div className="mb-1">
            <MessageContent 
              message={message} 
              currentUserId={currentUserId}
              isOwnMessage={isOwnMessage}
              isStickerSaved={isStickerSaved}
              onToggleSticker={onToggleSticker}
              isPending={isPending}
            />
          </div>
          
          <MessageTimestamp 
            timestamp={message.timestamp} 
            isOwnMessage={isOwnMessage}
            deliveryStatus={message.delivery_status}
          />
        </div>
      </div>
    </div>
  );
});
