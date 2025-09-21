import { memo, useState, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { TemporaryMediaMessage } from "./TemporaryMediaMessage";
import { MessageStatus } from "./MessageStatus";
import { Reply } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";
import { useToast } from "../ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: (message: Message) => void;
  currentUserId?: string;
}

export const MessageBubble = memo(function MessageBubble({ message, isOwnMessage, onReply, currentUserId }: MessageBubbleProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  // Memoize profile click handler
  const handleProfileClick = useCallback(async () => {
    if (!message.profile?.user_id || isCheckingProfile) return;
    
    setIsCheckingProfile(true);
    
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', message.profile.user_id)
        .single();

      if (error) throw error;

      if (!profile) {
        toast({
          title: "Perfil não encontrado",
          description: "Este perfil foi excluído ou está fora da área",
          variant: "destructive",
        });
        return;
      }

      navigate(`/perfil/${message.profile.user_id}`);
    } catch (error) {
      console.error('Error checking profile:', error);
      toast({
        title: "Perfil indisponível",
        description: "Este perfil foi excluído ou está fora da área",
        variant: "destructive",
      });
    } finally {
      setIsCheckingProfile(false);
    }
  }, [message.profile?.user_id, isCheckingProfile, navigate, toast]);

  // Memoize reply handler
  const handleReply = useCallback(() => {
    onReply(message);
  }, [onReply, message]);

  // Memoize computed values to prevent recalculation
  const messageClasses = useMemo(() => ({
    container: cn(
      "flex w-full items-end space-x-2 mb-3 group animate-message-in",
      isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row"
    ),
    content: cn(
      "flex max-w-[75%] flex-col relative",
      isOwnMessage ? "items-end" : "items-start"
    ),
    bubble: cn(
      "relative px-3 py-2 shadow-lg transition-all duration-200 hover:shadow-xl",
      isOwnMessage 
        ? "bg-chat-bubble-own text-chat-bubble-text-own rounded-2xl rounded-br-md" 
        : "bg-chat-bubble-other text-chat-bubble-text-other rounded-2xl rounded-bl-md"
    ),
    timestamp: cn(
      "flex items-center gap-1 text-xs opacity-70",
      isOwnMessage ? "justify-end" : "justify-start"
    )
  }), [isOwnMessage]);

  // Memoize media content detection
  const mediaContent = useMemo(() => {
    const contentUrl = message.content || message.file_url || '';
    const isTemporaryByUrl = contentUrl.includes('/temporary/');
    const isTemporaryByFlag = Boolean((message as any).is_temporary);
    const isTempType = message.type === 'temporary_image' || message.type === 'temporary_video';
    const isTemporaryMedia = isTemporaryByUrl || isTemporaryByFlag || isTempType;

    const isImageType = message.type === 'image' || message.type === 'temporary_image';
    const isVideoType = message.type === 'video' || message.type === 'temporary_video';
    
    return { contentUrl, isTemporaryMedia, isImageType, isVideoType };
  }, [message.content, message.file_url, message.type]);

  return (
    <div className={messageClasses.container}>
      {/* Avatar apenas para mensagens recebidas */}
      {!isOwnMessage && (
        <Avatar 
          className="h-6 w-6 cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0 mb-1"
          onClick={handleProfileClick}
        >
          <AvatarImage src={message.profile?.avatar_url || ''} />
          <AvatarFallback className="text-xs">
            {message.profile?.full_name?.[0]?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      <div className={messageClasses.content}>
        {/* Botão de resposta */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity z-10 h-6 w-6"
          style={{ [isOwnMessage ? 'left' : 'right']: '0' }}
          onClick={handleReply}
        >
          <Reply className="h-3 w-3" />
        </Button>

        {/* Nome do usuário (apenas para mensagens recebidas) */}
        {!isOwnMessage && (
          <span 
            className="text-xs font-medium mb-1 cursor-pointer hover:underline text-chat-active px-2" 
            onClick={handleProfileClick}
          >
            {message.profile?.full_name || 'Anonymous'}
          </span>
        )}
        
        <div className={messageClasses.bubble}>
          {/* Resposta citada */}
          {message.replyTo && (
            <div className="mb-2 rounded-lg bg-black/20 px-3 py-2 text-sm border-l-2 border-white/30">
              <span className="text-xs opacity-70">Resposta para:</span>
              <p className="truncate font-medium">{message.replyTo.content}</p>
            </div>
          )}
          
          {/* Conteúdo da mensagem */}
          <div className="mb-1">
            {(() => {
              const { contentUrl, isTemporaryMedia, isImageType, isVideoType } = mediaContent;
              
              if (isTemporaryMedia && currentUserId && (isImageType || isVideoType)) {
                return <TemporaryMediaMessage message={message} currentUserId={currentUserId} />;
              }

              if (isImageType) {
                return <ImageMessage message={message} />;
              }

              if (isVideoType) {
                return (
                  <video
                    src={contentUrl}
                    controls
                    className="max-w-[280px] rounded-lg"
                  />
                );
              }

              return null;
            })()}
            {message.type === "audio" && <AudioMessage message={message} />}
            {message.type === "gif" && (
              <img
                src={message.content}
                alt="GIF"
                className="max-h-48 rounded-lg"
                style={{ display: 'block' }}
              />
            )}
            {(message.type === "text" || message.type === "emoji") && (
              <TextMessage message={message} />
            )}
          </div>
          
          {/* Timestamp e status */}
          <div className={messageClasses.timestamp}>
            <span>
              {new Date(message.timestamp).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit'
              })}
            </span>
            {isOwnMessage && (
              <MessageStatus 
                status={message.delivery_status || 'sent'} 
                className="ml-1"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
