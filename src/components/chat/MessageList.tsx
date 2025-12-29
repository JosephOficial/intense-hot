import { memo } from "react";
import { Message } from "./types";
import { MessageBubble } from "./MessageBubble";
import { useAdminUsers } from "@/hooks/useAdminCheck";

interface MessageListProps {
  messages: Message[];
  userId?: string;
  onReply: (message: Message) => void;
}

export const MessageList = memo(function MessageList({ messages, userId, onReply }: MessageListProps) {
  const { data: adminUsersMap } = useAdminUsers();
  
  // Use flex-col-reverse to avoid array reversal
  return (
    <div 
      className="flex-1 overflow-y-auto p-4 space-y-1 mt-16 mb-20 flex flex-col-reverse"
      style={{
        background: "linear-gradient(to bottom, hsl(217, 33%, 12%), hsl(217, 33%, 8%))"
      }}
    >
      {messages.map((message) => {
        // Check if message sender is admin and get their colors
        const adminInfo = adminUsersMap?.get(message.profile?.user_id || '');
        const isAdmin = !!adminInfo;
        
        return (
          <MessageBubble
            key={message.id}
            message={message}
            isOwnMessage={message.sender === userId}
            onReply={onReply}
            currentUserId={userId}
            isAdmin={isAdmin}
            adminLineColor={adminInfo?.lineColor || '#ff0000'}
            adminTextColor={adminInfo?.textColor || '#ffffff'}
          />
        );
      }).reverse()}
    </div>
  );
});
