import { memo } from "react";
import { Message } from "./types";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
}

export const MessageList = memo(function MessageList({ messages, userId, onReply }: MessageListProps) {
  // Use flex-col-reverse to avoid array reversal
  return (
    <div 
      className="flex-1 overflow-y-auto p-4 space-y-1 mt-16 mb-20 flex flex-col-reverse"
      style={{
        background: "linear-gradient(to bottom, hsl(217, 33%, 12%), hsl(217, 33%, 8%))"
      }}
    >
      {messages.map((message) => {
        // Ler cores do profile_data da mensagem (salvas no momento do envio)
        const profileData = message.profile as any;
        const isAdmin = profileData?.isAdmin === true;
        const adminLineColor = profileData?.adminLineColor || '#ff0000';
        const adminTextColor = profileData?.adminTextColor || '#ffffff';
        
        return (
          <MessageBubble
            key={message.id}
            message={message}
            isOwnMessage={message.sender === userId}
            onReply={onReply}
            currentUserId={userId}
            isAdmin={isAdmin}
            adminLineColor={adminLineColor}
            adminTextColor={adminTextColor}
          />
        );
      }).reverse()}
    </div>
  );
});
