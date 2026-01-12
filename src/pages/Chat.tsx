
import React from "react";
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";

console.log("Chat.tsx loaded and executed!");

function Chat() {
  const { roomId, groupId } = useParams();
  
  console.log("[Chat] Component rendered with params:", { roomId, groupId });

  // Se não houver groupId, retorna um fallback simples
  if (!groupId) {
    console.warn("[Chat] No groupId found in params");
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Grupo não encontrado.
      </div>
    );
  }

  // O nome do grupo DEVE vir da API, mas como placeholder manteremos
  const groupName = "Chat Group";
  
  console.log("[Chat] Rendering ChatRoom with params:", { roomId, groupId });

  return <ChatRoom roomId={roomId} groupId={groupId} groupName={groupName} />;
}

export default Chat;
