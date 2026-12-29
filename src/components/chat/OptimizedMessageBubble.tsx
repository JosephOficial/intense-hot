import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { MessageContent } from "./MessageContent";
import { MessageStatus } from "./MessageStatus";
import { Shield } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useNavigate } from "react-router-dom";
import { MessageLongPressMenu } from "./MessageLongPressMenu";
import { MessageReactions } from "./MessageReactions";
import { QuickReactionsBar } from "./QuickReactionsBar";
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

const MessageTimestamp = memo(function MessageTimestamp({
  timestamp, isOwnMessage, deliveryStatus,
}: { timestamp: string; isOwnMessage: boolean; deliveryStatus?: string }) {
  const formattedTime = useMemo(() => new Date(timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), [timestamp]);
  const status = deliveryStatus as "sent" | "delivered" | "read" | undefined;
  return (
    <div className={cn("flex items-center gap-1 text-xs opacity-70", isOwnMessage ? "justify-end" : "justify-start")}>
      <span>{formattedTime}</span>
      {isOwnMessage && <MessageStatus status={status || 'sent'} className="ml-1" />}
    </div>
  );
});

const ReplyPreview = memo(function ReplyPreview({
  replyTo, borderColor,
}: { replyTo: Message["replyTo"]; borderColor?: string }) {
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

/** Hook simples para detectar long-press (touch+mouse). Retorna ref para saber se foi acionado. */
function useLongPress(onLongPress: () => void, ms = 450) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggeredRef = useRef(false);

  const start = useCallback(() => {
    triggeredRef.current = false;
    timerRef.current = setTimeout(() => {
      triggeredRef.current = true;
      onLongPress();
    }, ms);
  }, [onLongPress, ms]);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return {
    triggeredRef,
    handlers: {
      onTouchStart: start,
      onTouchEnd: clear,
      onTouchMove: clear,
      onMouseDown: start,
      onMouseUp: clear,
      onMouseLeave: clear,
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault();
        onLongPress();
      },
    },
  };
}

/** Hook para fechar ao clicar fora do elemento referenciado */
function useClickOutside(ref: React.RefObject<HTMLElement>, onOutside: () => void) {
  useEffect(() => {
    const handle = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onOutside();
      }
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("touchstart", handle);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("touchstart", handle);
    };
  }, [ref, onOutside]);
}

export const OptimizedMessageBubble = memo(function OptimizedMessageBubble({
  message, isOwnMessage, onReply, currentUserId,
  isAdmin = false, adminLineColor = '#ff0000', adminTextColor = '#ffffff',
  onToggleSticker, isStickerSaved = false, isPending = false, scope = "room",
}: OptimizedMessageBubbleProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const longPress = useLongPress(() => {
    setShowReactions(false);
    setMenuOpen(true);
  });

  useClickOutside(bubbleRef, () => setShowReactions(false));

  const handleProfileClick = useCallback(() => {
    if (!message.profile?.user_id) return;
    navigate(`/perfil/${message.profile?.user_id}`);
  }, [message.profile?.user_id, navigate]);

  const handleBubbleClick = useCallback(() => {
    // Se foi long-press, não faz nada (menu já abriu)
    if (longPress.triggeredRef.current) return;
    setShowReactions((prev) => !prev);
  }, [longPress.triggeredRef]);

  const menu = (
    <MessageLongPressMenu
      message={message}
      isOwnMessage={isOwnMessage}
      scope={scope}
      open={menuOpen}
      onClose={() => setMenuOpen(false)}
      onReply={onReply}
    />
  );

  const bubbleContent = (
    <>
      <ReplyPreview replyTo={message.replyTo} borderColor={isAdmin ? adminLineColor : undefined} />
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
      <MessageTimestamp timestamp={message.timestamp} isOwnMessage={isOwnMessage} deliveryStatus={message.delivery_status} />
      {(message as any).edited_at && <span className="text-[10px] opacity-60 ml-1">(editada)</span>}
    </>
  );

  // Mensagem destacada com pimentas: faixa de ponta a ponta, brilhando mais quanto maior o valor.
  if (message.highlightPeppers) {
    const glow = Math.min(message.highlightPeppers, 400) / 400;
    return (
      <div
        ref={bubbleRef}
        className="message-highlight relative -mx-4 mb-3 flex items-start gap-3 px-4 py-3 animate-message-in"
        style={{ "--glow": glow } as React.CSSProperties}
      >
        <Avatar className="h-9 w-9 shrink-0 cursor-pointer" onClick={handleProfileClick}>
          <AvatarImage src={message.profile?.avatar_url || ''} loading="lazy" />
          <AvatarFallback className="text-xs">{message.profile?.full_name?.[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between gap-2">
            <button type="button" className="flex min-w-0 items-center gap-1 text-sm font-semibold text-pink-300" onClick={handleProfileClick}>
              {isAdmin && <Shield className="h-3 w-3 shrink-0" aria-label="ADM" />}
              <span className="truncate">{message.profile?.full_name || 'Anonymous'}</span>
            </button>
            <span className="shrink-0 rounded-full bg-black/30 px-2 py-0.5 text-xs font-bold text-white" aria-label={`Destacada com ${message.highlightPeppers} pimentas`}>
              🌶️ {message.highlightPeppers}
            </span>
          </div>
          {showReactions && (
            <QuickReactionsBar messageId={message.id} scope={scope} onClose={() => setShowReactions(false)} />
          )}
          <div {...longPress.handlers} onClick={handleBubbleClick} className="cursor-pointer select-none text-white">
            <ReplyPreview replyTo={message.replyTo} />
            <MessageContent
              message={message}
              currentUserId={currentUserId}
              isOwnMessage={isOwnMessage}
              isStickerSaved={isStickerSaved}
              onToggleSticker={onToggleSticker}
              isPending={isPending}
            />
            <div className="flex justify-end text-white">
              <MessageTimestamp timestamp={message.timestamp} isOwnMessage={isOwnMessage} deliveryStatus={message.delivery_status} />
            </div>
          </div>
          <MessageReactions messageId={message.id} scope={scope} alignEnd={false} />
        </div>
        {menu}
      </div>
    );
  }

  if (isAdmin) {
    const adminStyle = {
      '--admin-line-color': adminLineColor,
      '--admin-text-color': adminTextColor,
    } as React.CSSProperties;

    return (
      <>
        <div
          className={cn(
            "flex w-full items-end space-x-2 mb-3 animate-message-in",
            isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row"
          )}
          style={adminStyle}
        >
          <div className="relative flex-shrink-0 mb-1">
            <Avatar className="h-8 w-8 cursor-pointer hover:opacity-90 transition-opacity" onClick={handleProfileClick}>
              <AvatarImage src={message.profile?.avatar_url || ''} loading="lazy" />
              <AvatarFallback className="text-xs">{message.profile?.full_name?.[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 admin-badge rounded-full p-0.5">
              <Shield className="h-2.5 w-2.5 text-white" />
            </div>
          </div>

          <div ref={bubbleRef} className={cn("flex max-w-[75%] flex-col relative", isOwnMessage ? "items-end" : "items-start")}>
            <span
              className="text-xs font-bold mb-1 cursor-pointer hover:underline flex items-center gap-1 px-2 admin-text-glow"
              style={{ color: adminLineColor }}
              onClick={handleProfileClick}
            >
              <Shield className="h-3 w-3" style={{ color: adminLineColor }} />
              {message.profile?.full_name || 'Anonymous'}
              <span className="text-[9px] font-bold ml-1 px-1 py-0.5 rounded" style={{ backgroundColor: adminLineColor, color: '#fff' }}>ADM</span>
            </span>

            {showReactions && (
              <QuickReactionsBar
                messageId={message.id}
                scope={scope}
                onClose={() => setShowReactions(false)}
              />
            )}

            <div
              {...longPress.handlers}
              onClick={handleBubbleClick}
              className={cn(
                "relative px-3 py-2 shadow-lg admin-bubble select-none",
                isOwnMessage
                  ? "bg-chat-bubble-own text-chat-bubble-text-own rounded-2xl rounded-br-md"
                  : "bg-chat-bubble-other text-chat-bubble-text-other rounded-2xl rounded-bl-md"
              )}
            >
              {bubbleContent}
            </div>
            <MessageReactions messageId={message.id} scope={scope} alignEnd={isOwnMessage} />
          </div>
        </div>
        {menu}
      </>
    );
  }

  return (
    <div className={cn("flex w-full items-end space-x-2 mb-3 animate-message-in", isOwnMessage ? "flex-row-reverse space-x-reverse" : "flex-row")}>
      <Avatar className="h-8 w-8 cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0 mb-1" onClick={handleProfileClick}>
        <AvatarImage src={message.profile?.avatar_url || ''} loading="lazy" />
        <AvatarFallback className="text-xs">{message.profile?.full_name?.[0]?.toUpperCase()}</AvatarFallback>
      </Avatar>

      <div ref={bubbleRef} className={cn("flex max-w-[75%] flex-col relative", isOwnMessage ? "items-end" : "items-start")}>
        <span
          className={cn("text-xs font-medium mb-1 cursor-pointer hover:underline px-2", isOwnMessage ? "text-chat-bubble-text-own" : "text-chat-active")}
          onClick={handleProfileClick}
        >
          {message.profile?.full_name || 'Anonymous'}
        </span>

        {showReactions && (
          <QuickReactionsBar
            messageId={message.id}
            scope={scope}
            onClose={() => setShowReactions(false)}
          />
        )}

        <div
          {...longPress.handlers}
          onClick={handleBubbleClick}
          className={cn(
            "relative px-3 py-2 shadow-lg transition-all duration-200 hover:shadow-xl select-none cursor-pointer",
            isOwnMessage
              ? "bg-chat-bubble-own text-chat-bubble-text-own rounded-2xl rounded-br-md"
              : "bg-chat-bubble-other text-chat-bubble-text-other rounded-2xl rounded-bl-md"
          )}
        >
          {bubbleContent}
        </div>

        <MessageReactions messageId={message.id} scope={scope} alignEnd={isOwnMessage} />
      </div>

      {menu}
    </div>
  );
});
