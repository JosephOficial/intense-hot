import { useParams } from "react-router-dom";
import { ChatHeader } from "./ChatHeader";
import { DirectChatContent } from "./DirectChatContent";
import { useDirectChat } from "@/hooks/useDirectChat";

export function DirectChat() {
  const { userId } = useParams();
  const { 
    messages, 
    messageCount, 
    profile, 
    onlineUsers, 
    sendMessage,
    user 
  } = useDirectChat(userId);

  if (!profile) {
    return <div>Loading...</div>;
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