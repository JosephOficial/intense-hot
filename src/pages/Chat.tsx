
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";

function Chat() {
  const { groupId } = useParams();

  if (!groupId) {
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Grupo não encontrado.
      </div>
    );
  }

  const groupName = "Chat Group";

  return <ChatRoom groupId={groupId} groupName={groupName} />;
}

export default Chat;
