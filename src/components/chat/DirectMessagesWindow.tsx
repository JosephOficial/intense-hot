import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Flame } from "lucide-react";

interface DirectMessagesWindowProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ChatPreview {
  userId: string;
  lastMessage: string;
  unreadCount: number;
  profile: {
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
    is_couple?: boolean;
  };
  timestamp: string;
}

export function DirectMessagesWindow({ open, onOpenChange }: DirectMessagesWindowProps) {
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const user = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const fetchChats = async () => {
      const { data: messages, error } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching chats:', error);
        return;
      }

      // Group messages by chat partner and get latest message
      const chatPreviews = new Map<string, ChatPreview>();

      for (const message of messages) {
        const partnerId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        
        if (!chatPreviews.has(partnerId)) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', partnerId)
            .single();

          const unreadCount = messages.filter(
            m => m.receiver_id === user.id && m.sender_id === partnerId && !m.read_at
          ).length;

          chatPreviews.set(partnerId, {
            userId: partnerId,
            lastMessage: message.content || "Enviou um anexo",
            unreadCount,
            profile: profile || {
              username: "Usuário",
              full_name: null,
              avatar_url: null,
            },
            timestamp: new Date(message.created_at).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit'
            }),
          });
        }
      }

      setChats(Array.from(chatPreviews.values()));
    };

    fetchChats();

    // Subscribe to new messages
    const channel = supabase
      .channel('direct_messages_window')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchChats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleChatClick = (userId: string) => {
    navigate(`/chat/direct/${userId}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-dark">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            Mensagens Diretas
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col space-y-2 max-h-[70vh] overflow-y-auto p-2">
          {chats.map((chat) => (
            <div
              key={chat.userId}
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-dark-lighter cursor-pointer transition-colors"
              onClick={() => handleChatClick(chat.userId)}
            >
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={chat.profile.avatar_url || undefined} />
                  <AvatarFallback>
                    {(chat.profile.username || chat.profile.full_name || "?").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {chat.profile.is_couple && (
                  <Flame className="absolute -bottom-1 -right-1 h-4 w-4 text-primary fill-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-white truncate">
                    {chat.profile.full_name || chat.profile.username || "Usuário"}
                  </h3>
                  <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                    {chat.timestamp}
                  </span>
                </div>
                <p className="text-sm text-gray-400 truncate">
                  {chat.lastMessage}
                </p>
              </div>
              {chat.unreadCount > 0 && (
                <Badge variant="secondary" className="rounded-full bg-primary text-white">
                  {chat.unreadCount}
                </Badge>
              )}
            </div>
          ))}
          {chats.length === 0 && (
            <p className="text-center text-gray-400 py-4">
              Nenhuma mensagem ainda
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}