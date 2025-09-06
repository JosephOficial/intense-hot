import { useEffect, useRef } from "react";
import { WhatsAppMessage } from "./WhatsAppMessage";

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

interface WhatsAppMessageListProps {
  messages: Message[];
  currentUserId?: string;
  loading: boolean;
  isTyping: boolean;
}

export function WhatsAppMessageList({ 
  messages, 
  currentUserId, 
  loading, 
  isTyping 
}: WhatsAppMessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando mensagens...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth"
      style={{ 
        scrollbarWidth: 'thin',
        scrollbarColor: 'hsl(var(--whatsapp-border)) transparent'
      }}
    >
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-4 opacity-30">
              <svg viewBox="0 0 24 24" className="w-full h-full fill-current text-muted-foreground">
                <path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 3.04 1.05 4.35L1 22l5.65-2.05C8.96 20.64 10.46 21 12 21c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.4 0-2.78-.3-4.05-.9L6 20l.9-1.95C6.3 16.78 6 15.4 6 14c0-4.42 3.58-8 8-8s8 3.58 8 8-3.58 8-8 8z"/>
                <circle cx="9" cy="14" r="1"/>
                <circle cx="12" cy="14" r="1"/>
                <circle cx="15" cy="14" r="1"/>
              </svg>
            </div>
            <p className="text-muted-foreground text-lg">
              Comece a conversar!
            </p>
            <p className="text-muted-foreground text-sm mt-2">
              Suas mensagens aparecerão aqui
            </p>
          </div>
        </div>
      ) : (
        <>
          {messages.map((message, index) => {
            const isOwn = message.sender_id === currentUserId;
            const previousMessage = index > 0 ? messages[index - 1] : null;
            const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
            
            // Check if this message should have a tail (last in a group from same sender)
            const shouldShowTail = !nextMessage || 
              nextMessage.sender_id !== message.sender_id ||
              new Date(nextMessage.created_at).getTime() - new Date(message.created_at).getTime() > 60000; // 1 minute gap
            
            // Check if this is the first message in a group from same sender
            const isFirstInGroup = !previousMessage || 
              previousMessage.sender_id !== message.sender_id ||
              new Date(message.created_at).getTime() - new Date(previousMessage.created_at).getTime() > 60000; // 1 minute gap

            return (
              <WhatsAppMessage
                key={message.id}
                message={message}
                isOwn={isOwn}
                shouldShowTail={shouldShowTail}
                isFirstInGroup={isFirstInGroup}
              />
            );
          })}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex items-center gap-2">
              <div className="whatsapp-message-in p-3 max-w-xs">
                <div className="whatsapp-typing-indicator">
                  <div className="whatsapp-typing-dot"></div>
                  <div className="whatsapp-typing-dot"></div>
                  <div className="whatsapp-typing-dot"></div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}