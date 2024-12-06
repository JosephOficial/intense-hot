import { ChatLayout } from "@/components/chat/ChatLayout";
import { ChatListItem } from "@/components/chat/ChatListItem";

const Chat = () => {
  const chats = [
    {
      id: 1,
      name: "INTENSE HOT",
      lastMessage: "Você: para entrar no grupo de CASAIS VERIFICAD...",
      timestamp: new Date().toISOString(),
      avatar: "/lovable-uploads/56b47731-6c87-498e-ba47-ebb6826aef6e.png",
      isIntense: true,
      unreadCount: 0
    },
    {
      id: 2,
      name: "TODAS REGIÕES",
      lastMessage: "Anderson, Jack e Davi: Pode chamar no pv",
      timestamp: new Date().toISOString(),
      avatar: "/lovable-uploads/4ff0c02f-592e-4507-927b-eee69d05077b.png",
      isIntense: true,
      unreadCount: 3
    }
  ];

  return (
    <ChatLayout>
      {chats.map((chat) => (
        <ChatListItem
          key={chat.id}
          name={chat.name}
          lastMessage={chat.lastMessage}
          timestamp={chat.timestamp}
          avatar={chat.avatar}
          isIntense={chat.isIntense}
          unreadCount={chat.unreadCount}
        />
      ))}
    </ChatLayout>
  );
};

export default Chat;