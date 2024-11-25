import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { ChevronLeft, Settings, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToast } from "./ui/use-toast";
import { MessageBubble } from "./chat/MessageBubble";
import { ChatInput } from "./chat/ChatInput";
import { Message } from "./chat/types";
import { ChatSettings } from "./chat/ChatSettings";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ChatRoomProps {
  groupId: string;
  groupName: string;
}

export function ChatRoom({ groupId, groupName }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const navigate = useNavigate();
  const user = useUser();
  const { toast } = useToast();

  useEffect(() => {
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`,
        },
        (payload) => {
          const newMessage: Message = {
            id: payload.new.id,
            content: payload.new.content || payload.new.file_url || '',
            sender: payload.new.user_id,
            timestamp: new Date(payload.new.created_at).toLocaleTimeString(),
            type: payload.new.type as Message["type"],
            profile: payload.new.profile_data as Message["profile"],
            replyTo: payload.new.reply_to
          };
          setMessages((prev) => [...prev, newMessage]);
          setMessageCount(prev => prev + 1);
        }
      )
      .subscribe();

    // Track online presence
    const presenceChannel = supabase.channel('online_users')
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const online = new Set(Object.keys(state));
        setOnlineUsers(online);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && user) {
          await presenceChannel.track({ user_id: user.id });
        }
      });

    fetchMessages();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(presenceChannel);
    };
  }, [groupId]);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*, profiles(*)')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = data.map(msg => ({
        id: msg.id,
        content: msg.content || msg.file_url || '',
        sender: msg.user_id,
        timestamp: new Date(msg.created_at).toLocaleTimeString(),
        type: msg.type as Message["type"],
        profile: msg.profile_data as Message["profile"],
        replyTo: msg.reply_to
      }));

      setMessages(formattedMessages);
      setMessageCount(formattedMessages.length);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const { error } = await supabase
        .from('messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          group_id: groupId,
          room_id: '1',
          user_id: user.id,
          type,
          profile_data: profile,
          reply_to: replyTo?.id || null
        });

      if (error) throw error;
      setReplyTo(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  const handleClearMessages = async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('group_id', groupId);

      if (error) throw error;
      
      setMessages([]);
      setMessageCount(0);
      
      toast({
        title: "Success",
        description: "All messages have been cleared",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear messages",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex h-screen flex-col bg-dark">
      <div className="fixed top-0 left-0 right-0 z-50 bg-dark-lighter">
        <div className="flex items-center p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="mr-2"
          >
            <ChevronLeft className="h-6 w-6 text-white" />
          </Button>
          <div className="flex flex-col flex-1">
            <span className="text-lg font-semibold text-white">
              {groupName}
            </span>
            <span className="text-sm text-gray-400">
              {onlineUsers.size} online • {messageCount} messages
            </span>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="mr-2">
                <Trash2 className="h-6 w-6 text-white" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all messages?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. All messages in this group will be permanently deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearMessages}>
                  Clear Messages
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Settings className="h-6 w-6 text-white" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <ChatSettings />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 mt-16 mb-20">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwnMessage={message.sender === user?.id}
            onReply={() => setReplyTo(message)}
          />
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        {replyTo && (
          <div className="mb-2 p-2 bg-dark rounded-lg flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Replying to: {replyTo.content.substring(0, 50)}...
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReplyTo(null)}
            >
              Cancel
            </Button>
          </div>
        )}
        <ChatInput
          groupId={groupId}
          onSendMessage={handleSendMessage}
          replyTo={replyTo}
        />
      </div>
    </div>
  );
}