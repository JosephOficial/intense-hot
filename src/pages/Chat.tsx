import { BottomNav } from "@/components/BottomNav";
import { ChatLayout } from "@/components/chat/ChatLayout";
import { ChatListItem } from "@/components/chat/ChatListItem";

const Chat = () => {
  const chatItems = [
    {
      id: "1",
      name: "J.J.",
      avatar: "JJ",
      lastMessage: "📷 Foto",
      time: "17:03",
      unread: 2,
    },
    {
      id: "2",
      name: "INTENSE",
      avatar: "IN",
      lastMessage: "📷 Foto",
      time: "11:42",
      unread: 0,
    },
    {
      id: "3",
      name: "Mina Gata 🍑🦊",
      avatar: "MG",
      lastMessage: "Reagiu com ❤️ a '8.003'",
      time: "13:51",
      unread: 1,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0E1621]">
      <ChatLayout>
        <div className="flex flex-col">
          {chatItems.map((chat) => (
            <ChatListItem key={chat.id} {...chat} />
          ))}
        </div>
      </ChatLayout>
      <BottomNav />
    </div>
  );
};

export default Chat;