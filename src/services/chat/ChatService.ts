
// This is a mock file to fix the type errors
import { Message } from "../../hooks/chat/types";

export const getMessages = async (roomId: string): Promise<Message[]> => {
  return [];
};

export const sendMessage = async (message: Partial<Message>): Promise<Message> => {
  return {
    id: "mock-id",
    content: message.content || "",
    sender_id: message.sender_id || "",
    created_at: new Date().toISOString(),
  };
};

export const transformMessage = (message: any): Message => {
  return {
    id: message.id || "",
    content: message.content || "",
    sender_id: message.sender_id || "",
    created_at: message.created_at || new Date().toISOString(),
    type: message.type || "text",
  };
};
