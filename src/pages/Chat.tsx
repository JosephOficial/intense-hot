import { ConversationsList } from "@/components/chat/ConversationsList";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";

export default function Chat() {
  return (
    <div className="flex flex-col h-screen bg-dark">
      <Header title="Conversas" />
      <div className="flex-1 mt-16 mb-16">
        <ConversationsList />
      </div>
      <BottomNav />
    </div>
  );
}