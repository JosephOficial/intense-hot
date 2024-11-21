import { BottomNav } from "@/components/BottomNav";
import { Avatar } from "@/components/ui/avatar";

const Chat = () => {
  const recentChats = [
    { id: 1, name: "João Silva", lastMessage: "Oi, tudo bem?", time: "10:30", unread: 2 },
    { id: 2, name: "Maria Santos", lastMessage: "Até mais!", time: "09:15", unread: 0 },
  ];

  return (
    <div className="min-h-screen pb-16">
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold text-white">Conversas Recentes</h2>
        <div className="space-y-4">
          {recentChats.map((chat) => (
            <div key={chat.id} className="flex items-center space-x-4 rounded-lg bg-dark-lighter p-4">
              <Avatar className="h-12 w-12">
                <img src="/placeholder.svg" alt={chat.name} />
              </Avatar>
              <div className="flex-1">
                <h3 className="font-medium text-white">{chat.name}</h3>
                <p className="text-sm text-gray-400">{chat.lastMessage}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">{chat.time}</p>
                {chat.unread > 0 && (
                  <span className="mt-1 inline-block rounded-full bg-primary px-2 py-0.5 text-xs text-white">
                    {chat.unread}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Chat;