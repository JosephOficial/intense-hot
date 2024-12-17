import { useParams } from "react-router-dom";
import { ChatHeader } from "./ChatHeader";
import { DirectChatContent } from "./DirectChatContent";
import { useDirectChat } from "@/hooks/useDirectChat";
import { Loader2 } from "lucide-react";

export function DirectChat() {
  const { userId } = useParams();
  const { 
    messages, 
    messageCount, 
    profile, 
    onlineUsers, 
    sendMessage,
    user,
    isLoading,
    error 
  } = useDirectChat(userId);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-dark text-white">
        <p className="text-xl">User not found or unavailable</p>
        <p className="text-gray-400">The profile you're looking for doesn't exist</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-dark">
      <ChatHeader 
        groupName={profile.full_name || profile.username || "Chat"}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={async () => {}}
        avatarUrl={profile.avatar_url}
      />

      <DirectChatContent 
        messages={messages}
        userId={user?.id}
        onSendMessage={sendMessage}
      />
    </div>
  );
}