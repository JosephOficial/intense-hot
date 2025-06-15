
import React from "react";
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";

const Chat = () => {
  const { roomId, groupId } = useParams();

  // O nome do grupo DEVE vir da API, mas como placeholder manteremos
  const groupName = "Chat Group";

  // Se não houver groupId, retorna um fallback simples
  if (!groupId) {
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Grupo não encontrado.
      </div>
    );
  }

  return <ChatRoom groupId={groupId} groupName={groupName} />;
};

export default Chat;
