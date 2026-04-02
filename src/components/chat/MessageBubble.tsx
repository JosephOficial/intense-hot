import { memo, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { MSNEmoticonDisplay } from "./MSNEmoticons";
import { TemporaryMediaMessage } from "./TemporaryMediaMessage";
import { MessageStatus } from "./MessageStatus";
import { Reply, Sparkles, Plus, Check, Shield } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";
import { useUserStickers } from "@/hooks/useUserStickers";
import { toast } from "sonner";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  onReply: (message: Message) => void;
  currentUserId?: string;
  isAdmin?: boolean;
  adminLineColor?: string;
  adminTextColor?: string;
}

export const MessageBubble = memo(function MessageBubble({ 
  message, 
  isOwnMessage, 
  onReply, 
  currentUserId, 
  isAdmin = false,
  adminLineColor = '#ff0000',
  adminTextColor = '#ffffff'
}: MessageBubbleProps) {
  const navigate = useNavigate();
  const { stickers, uploadSticker, deleteSticker } = useUserStickers();

  // Verificar se a figurinha já está salva
  const isStickerSaved = useMemo(() => {
    if (message.type !== "custom_sticker") return false;
    return stickers.some(s => s.sticker_url === message.content);
  }, [message.type, message.content, stickers]);

  // Simplified profile click handler - apenas navega para o perfil
  const handleProfileClick = useCallback(() => {
    if (!message.profile?.user_id) return;
    navigate(`/perfil/${message.profile.user_id}`);
  }, [message.profile?.user_id, navigate]);

  // Handler para salvar/remover figurinha
  const handleToggleSticker = useCallback(async () => {
    if (!message.content) return;

    if (isStickerSaved) {
      // Remover figurinha
      const stickerToRemove = stickers.find(s => s.sticker_url === message.content);
      if (stickerToRemove) {
        deleteSticker.mutate(stickerToRemove.id);
      }
    } else {
      // Salvar figurinha - converter URL em File
      try {
        const response = await fetch(message.content);
        const blob = await response.blob();
        const filename = `sticker_${Date.now()}.webp`;
        const file = new File([blob], filename, { type: blob.type });
        
        await uploadSticker.mutateAsync(file);
      } catch (error) {
        toast.error("Erro ao salvar figurinha");
      }
    }
  }, [message.content, isStickerSaved, stickers, deleteSticker, uploadSticker]);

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
        : "bg-chat-bubble-other text-chat-bubble-text-other rounded-2xl rounded-bl-md",
      isAdmin && "border-2 border-red-500/50"
    ),
    timestamp: cn(
      "flex items-center gap-1 text-xs opacity-70",
      isOwnMessage ? "justify-end" : "justify-start"
    )
  }), [isOwnMessage, isAdmin]);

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

  // Admin message has special wrapper with neon lines - CENTRALIZED
  if (isAdmin) {
    const adminStyle = {
      '--admin-line-color': adminLineColor,
      '--admin-text-color': adminTextColor,
    } as React.CSSProperties;

    return (
      <div className="admin-message-wrapper" style={adminStyle}>
        {/* Top neon line with ATENÇÃO */}
        <div className="admin-neon-line w-full mb-3" />
        
        {/* Centralized admin content */}
        <div className="admin-message-content">
          {/* Avatar centralizado */}
          <div className="relative flex-shrink-0 mb-2">
            <Avatar 
              className="h-10 w-10 cursor-pointer hover:opacity-90 transition-opacity"
              onClick={handleProfileClick}
            >
              <AvatarImage src={message.profile?.avatar_url || ''} />
              <AvatarFallback className="text-sm">
                {message.profile?.full_name?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 admin-badge rounded-full p-0.5">
              <Shield className="h-3 w-3 text-white" />
            </div>
          </div>

          {/* Nome do usuário centralizado */}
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
          
          {/* Bubble centralizada */}
          <div className={cn(
            "relative px-4 py-3 shadow-lg transition-all duration-200 hover:shadow-xl rounded-2xl admin-bubble",
            "bg-chat-bubble-other text-chat-bubble-text-other"
          )}>
            {/* Resposta citada */}
            {message.replyTo && (
              <div 
                className="mb-2 rounded-lg bg-black/20 px-3 py-2 text-sm border-l-2"
                style={{ borderColor: adminLineColor }}
              >
                <span className="text-xs opacity-70">Resposta para:</span>
                <p className="truncate font-medium">{message.replyTo.content}</p>
              </div>
            )}
            
            {/* Conteúdo da mensagem com estilo admin */}
            <div className={cn("mb-1", (message.type === "text" || message.type === "emoji") && "admin-text-glow")}>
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
              {message.type === "premium_emoticon" && (
                <div className="relative">
                  <img
                    src={message.content}
                    alt="Emoticon Premium"
                    className="max-h-48 rounded-lg"
                    style={{ display: 'block' }}
                  />
                  <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full p-1">
                    <Sparkles className="h-3 w-3 text-white" />
                  </div>
                </div>
              )}
              {message.type === "custom_sticker" && (
                <div className="relative group/sticker">
                  <img
                    src={message.content}
                    alt="Figurinha"
                    className="max-h-48 rounded-lg"
                    style={{ display: 'block' }}
                  />
                </div>
              )}
              {(message.type === "text" || message.type === "emoji") && (
                <TextMessage message={message} />
              )}
              {message.type === "msn_emoticon" && (
                <MSNEmoticonDisplay emoticonId={message.content} />
              )}
            </div>
            
            {/* Timestamp centralizado */}
            <div className="flex items-center justify-center gap-1 text-xs opacity-70 mt-2">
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
        
        {/* Bottom neon line with ATENÇÃO */}
        <div className="admin-neon-line w-full mt-3" />
      </div>
    );
  }

  // Normal message (non-admin)
  return (
    <div className={messageClasses.container}>
      {/* Avatar para todas as mensagens */}
      <Avatar 
        className="h-8 w-8 cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0 mb-1"
        onClick={handleProfileClick}
      >
        <AvatarImage src={message.profile?.avatar_url || ''} />
        <AvatarFallback className="text-xs">
          {message.profile?.full_name?.[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>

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

        {/* Nome do usuário para todas as mensagens */}
        <span 
          className={cn(
            "text-xs font-medium mb-1 cursor-pointer hover:underline px-2",
            isOwnMessage ? "text-chat-bubble-text-own" : "text-chat-active"
          )}
          onClick={handleProfileClick}
        >
          {message.profile?.full_name || 'Anonymous'}
        </span>
        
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
            {message.type === "premium_emoticon" && (
              <div className="relative">
                <img
                  src={message.content}
                  alt="Emoticon Premium"
                  className="max-h-48 rounded-lg"
                  style={{ display: 'block' }}
                />
                <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full p-1">
                  <Sparkles className="h-3 w-3 text-white" />
                </div>
              </div>
            )}
            {message.type === "custom_sticker" && (
              <div className="relative group/sticker">
                <img
                  src={message.content}
                  alt="Figurinha"
                  className="max-h-48 rounded-lg"
                  style={{ display: 'block' }}
                />
                {/* Botão para adicionar/remover figurinha (apenas se não for própria mensagem) */}
                {!isOwnMessage && (
                  <Button
                    variant={isStickerSaved ? "default" : "secondary"}
                    size="icon"
                    className={cn(
                      "absolute top-2 right-2 opacity-0 group-hover/sticker:opacity-100 transition-all h-8 w-8 shadow-lg",
                      isStickerSaved && "bg-green-600 hover:bg-red-600"
                    )}
                    onClick={handleToggleSticker}
                    disabled={uploadSticker.isPending || deleteSticker.isPending}
                  >
                    {isStickerSaved ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
            )}
            {(message.type === "text" || message.type === "emoji") && (
              <TextMessage message={message} />
            )}
            {message.type === "msn_emoticon" && (
              <MSNEmoticonDisplay emoticonId={message.content} />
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
