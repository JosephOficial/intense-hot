import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { ChatList } from "@/components/chat/ChatList";

const Index = () => {
  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Chat" />
      <div className="mt-16">
        <ChatList />
      </div>
      <BottomNav />
    </div>
  );
};

export default Index;