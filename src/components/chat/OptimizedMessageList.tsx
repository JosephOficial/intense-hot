import { memo, useCallback, useMemo, useRef, useEffect } from "react";
import { Message } from "./types";
import { OptimizedMessageBubble } from "./OptimizedMessageBubble";
import { useUserStickers } from "@/hooks/useUserStickers";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { MessageScope } from "@/hooks/chat/useMessageActions";

interface OptimizedMessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
  scope?: MessageScope;
}

export const OptimizedMessageList = memo(function OptimizedMessageList({ 
  messages, 
  userId, 
  onReply,
  scope = "room"
}: OptimizedMessageListProps) {
  const { stickers, uploadSticker, deleteSticker } = useUserStickers();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll para o final quando mensagens mudam
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const handleToggleSticker = useCallback(async (message: Message, isSaved: boolean) => {
    if (!message.content) return;

    if (isSaved) {
      const stickerToRemove = stickers.find(s => s.sticker_url === message.content);
      if (stickerToRemove) {
        deleteSticker.mutate(stickerToRemove.id);
      }
    } else {
      try {
        const response = await fetch(message.content);
        const blob = await response.blob();
        const file = new File([blob], `sticker_${Date.now()}.webp`, { type: blob.type });
        await uploadSticker.mutateAsync(file);
      } catch {
        toast.error("Erro ao salvar figurinha");
      }
    }
  }, [stickers, deleteSticker, uploadSticker]);

  // Memoize sticker lookup for performance
  const stickerSet = useMemo(() => {
    return new Set(stickers.map(s => s.sticker_url));
  }, [stickers]);

  return (
    <div 
      ref={containerRef}
      className={cn("flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-1 mt-16", scope === "room" ? "mb-40" : "mb-20")}
      style={{
        background: "linear-gradient(to bottom, hsl(217, 33%, 12%), hsl(217, 33%, 8%))"
      }}
    >
      {messages.map((message) => {
        const profileData = message.profile as any;
        const isAdmin = profileData?.isAdmin === true;
        const adminLineColor = profileData?.adminLineColor || '#ff0000';
        const adminTextColor = profileData?.adminTextColor || '#ffffff';
        const isOwnMessage = message.sender === userId;
        const isStickerSaved = message.type === "custom_sticker" && stickerSet.has(message.content || '');

        return (
          <OptimizedMessageBubble
            key={message.id}
            message={message}
            isOwnMessage={isOwnMessage}
            onReply={onReply}
            currentUserId={userId}
            isAdmin={isAdmin}
            adminLineColor={adminLineColor}
            adminTextColor={adminTextColor}
            isStickerSaved={isStickerSaved}
            onToggleSticker={message.type === "custom_sticker" 
              ? () => handleToggleSticker(message, isStickerSaved) 
              : undefined
            }
            isPending={uploadSticker.isPending || deleteSticker.isPending}
            scope={scope}
          />
        );
      })}
      {/* Elemento para scroll automático */}
      <div ref={messagesEndRef} />
    </div>
  );
});
