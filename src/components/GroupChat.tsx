import { useParams } from "react-router-dom";
import { useGroupChat } from "@/hooks/useGroupChat";
import { ChatHeader } from "./chat/ChatHeader";
import { MessageList } from "./chat/MessageList";
import { ChatInput } from "./chat/ChatInput";

function GroupChat() {
  const { groupId } = useParams();

  if (!groupId) {
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Grupo não encontrado.
      </div>
    );
  }

  const {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    isLoading
  } = useGroupChat(groupId);

  return (
    <div className="flex flex-col h-screen bg-dark">
      <ChatHeader
        groupName="Chat do Grupo"
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={() => {}}
        userStatus={{
          isTyping: false,
          isRecording: false
        }}
      />
      
      <div className="flex flex-col h-screen pt-36">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-white">Carregando mensagens...</div>
          </div>
        ) : (
          <MessageList 
            messages={messages}
            userId={user?.id}
            onReply={(message) => setReplyTo(message)}
          />
        )}

        <ChatInput
          groupId={groupId}
          onSendMessage={handleSendMessage}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
        />
      </div>
    </div>
  );
}

export default GroupChat;