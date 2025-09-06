
import React from "react";
import { useParams } from "react-router-dom";
import { GroupChat } from "@/components/chat/GroupChat";

console.log("Chat.tsx loaded and executed!");

function Chat() {
  return <GroupChat />;
}

export default Chat;
