import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { Message } from "@/components/chat/types";
import { useMessages } from "./chat/useMessages";
import { usePresence } from "./chat/usePresence";
import { useMessageSubscription } from "./chat/useMessageSubscription";
import { useMessageHandling } from "./chat/useMessageHandling";

export function useChatRoom(groupId: string) {
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const user = useUser();

  const { 
    messages, 
    setMessages, 
    messageCount, 
    setMessageCount, 
    fetchMessages 
  } = useMessages({
    tableName: 'messages',
    conditions: { group_id: groupId }
  });

  const { onlineUsers } = usePresence('online_users');

  useMessageSubscription({
    tableName: 'messages',
    conditions: { group_id: groupId },
    onNewMessage: (newMessage) => {
      setMessages(prev => {
        const messageExists = prev.some(msg => msg.id === newMessage.id);
        if (messageExists) return prev;
        return [...prev, newMessage];
      });
      setMessageCount(prev => prev + 1);
    },
    onDeleteMessages: () => {
      setMessages([]);
      setMessageCount(0);
    }
  });

  const { handleSendMessage } = useMessageHandling(groupId, user, setMessages, setMessageCount, setReplyTo);

  return {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    refetchMessages: fetchMessages,
    user
  };
}