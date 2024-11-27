import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { Message } from "./chat/types";
import { ChatInput } from "./chat/ChatInput";
import { ChatHeader } from "./chat/ChatHeader";
import { MessageList } from "./chat/MessageList";
import { MessageLoader } from "./chat/MessageLoader";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "./ui/button"; // Added missing import

interface ChatRoomProps {
  groupId: string;
  groupName: string;
}

export function ChatRoom({ groupId, groupName }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const user = useUser();
  const { toast } = useToast();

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
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex h-screen flex-col bg-dark">
      <MessageLoader 
        groupId={groupId}
        onMessagesLoaded={setMessages}
        onMessageCountUpdate={setMessageCount}
      />
      
      <ChatHeader 
        groupName={groupName}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={async () => {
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
            console.error('Error clearing messages:', error);
            toast({
              title: "Error",
              description: "Failed to clear messages",
              variant: "destructive",
            });
          }
        }}
      />

      <MessageList 
        messages={messages}
        userId={user?.id}
        onReply={setReplyTo}
      />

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
