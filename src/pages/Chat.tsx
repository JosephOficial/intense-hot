import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";

const Chat = () => {
  const { roomId, groupId } = useParams();
  
  // This would typically come from your data/API
  const groupName = "Chat Group";

  return <ChatRoom groupId={groupId || ""} groupName={groupName} />;
};

export default Chat;