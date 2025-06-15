
import React from "react";
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";

const Chat: React.FC = () => {
  const { roomId, groupId } = useParams();

  // O nome do grupo DEVE vir da API, mas como placeholder manteremos
  const groupName = "Chat Group";

  return <ChatRoom groupId={groupId || ""} groupName={groupName} />;
};

export default Chat;
