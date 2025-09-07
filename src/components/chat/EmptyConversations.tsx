import { MessageCircle } from "lucide-react";

export function EmptyConversations() {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-gray-400">
      <MessageCircle className="h-12 w-12 mb-2" />
      <p>Nenhuma conversa ainda</p>
    </div>
  );
}