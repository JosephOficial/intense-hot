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
            lastMessage: message.content || "Sent an attachment",
            unreadCount,
            profile: profile || {
              username: "Unknown",
              full_name: null,
              avatar_url: null,
            },
            timestamp: new Date(message.created_at).toLocaleTimeString(),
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Direct Messages</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col space-y-4 max-h-[70vh] overflow-y-auto p-4">
          {chats.map((chat) => (
            <div
              key={chat.userId}
              className="flex items-center space-x-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              onClick={() => handleChatClick(chat.userId)}
            >
              <Avatar>
                <AvatarImage src={chat.profile.avatar_url || undefined} />
                <AvatarFallback>
                  {(chat.profile.username || chat.profile.full_name || "?").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {chat.profile.full_name || chat.profile.username || "Unknown User"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {chat.lastMessage}
                </p>
              </div>
              <div className="flex flex-col items-end space-y-1">
                <span className="text-xs text-gray-500">{chat.timestamp}</span>
                {chat.unreadCount > 0 && (
                  <Badge variant="secondary" className="rounded-full">
                    {chat.unreadCount}
                  </Badge>
                )}
              </div>
            </div>
          ))}
          {chats.length === 0 && (
            <p className="text-center text-gray-500 dark:text-gray-400">
              No messages yet
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}