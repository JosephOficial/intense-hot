
import React from "react";
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";

// Força o Vite a recarregar o arquivo e loga que ele está sendo carregado
console.log("Chat.tsx carregado!");

function Chat() {
  try {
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
  } catch (e) {
    // Caso algo quebre, retorna fallback amigável
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Erro ao carregar Chat: {String(e)}
      </div>
    );
  }
}

export default Chat;
