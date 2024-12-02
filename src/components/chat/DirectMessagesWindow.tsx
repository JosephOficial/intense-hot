import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";

interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  profile_data: any;
}

interface ChatUser {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string;
  last_message?: DirectMessage;
}

export function DirectMessagesWindow({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [chats, setChats] = useState<ChatUser[]>([]);
  const user = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !open) return;
    fetchChats();
  }, [user, open]);

  const fetchChats = async () => {
    if (!user) return;

    try {
      // Get all unique users I've chatted with
      const { data: messages } = await supabase
        .from('direct_messages')
        .select('*, profile_data')
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (!messages) return;

      // Get unique users and their last message
      const uniqueChats = new Map<string, ChatUser>();

      messages.forEach((msg) => {
        const otherUserId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;
        
        if (!uniqueChats.has(otherUserId)) {
          const profile = msg.profile_data;
          uniqueChats.set(otherUserId, {
            id: otherUserId,
            username: profile?.username || 'Unknown',
            full_name: profile?.full_name || 'Unknown',
            avatar_url: profile?.avatar_url || '',
            last_message: msg
          });
        }
      });

      setChats(Array.from(uniqueChats.values()));
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-dark text-white">
        <div className="p-4">
          <h2 className="text-xl font-semibold mb-4">Conversas</h2>
          <ScrollArea className="h-[400px] rounded-md border border-gray-800 p-4">
            <div className="space-y-4">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className="flex items-center space-x-4 p-2 rounded-lg hover:bg-gray-800 cursor-pointer transition-colors"
                  onClick={() => {
                    onOpenChange(false);
                    navigate(`/chat/direct/${chat.id}`);
                  }}
                >
                  <Avatar className="h-10 w-10">
                    <img src={chat.avatar_url || '/placeholder.svg'} alt={chat.username} />
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {chat.full_name || chat.username}
                    </p>
                    {chat.last_message && (
                      <p className="text-xs text-gray-400 truncate">
                        {chat.last_message.content}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}