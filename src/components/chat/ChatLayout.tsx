import { useState, useEffect } from "react";
import { Message } from "./types";
import { MessageList } from "./MessageList";
import { User } from "@supabase/supabase-js";
import { ChatSidebar } from "./ChatSidebar";
import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

interface ChatLayoutProps {
  activeTab: 'direct';
  onTabChange: (tab: 'direct') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  directMessages: any[];
  selectedChat: string | null;
  onChatSelect: (chatId: string) => void;
  onSendMessage: (content: string, type?: string) => void;
  messages: Message[];
  currentUser: User | null;
}

export function ChatLayout({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  directMessages,
  selectedChat,
  onChatSelect,
  onSendMessage,
  messages,
  currentUser
}: ChatLayoutProps) {
  const [messageInput, setMessageInput] = useState("");
  const { toast } = useToast();
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!selectedChat) return;

    const channel = supabase.channel(`room:${selectedChat}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        console.log('Presence state:', state);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          try {
            await channel.track({
              user_id: currentUser?.id,
              online_at: new Date().toISOString(),
              isTyping: false
            });
          } catch (error) {
            console.error('Error tracking presence:', error);
            toast({
              title: "Error",
              description: "Failed to update presence",
              variant: "destructive",
            });
          }
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedChat, currentUser, toast]);

  const handleSend = async () => {
    if (messageInput.trim()) {
      await onSendMessage(messageInput);
      setMessageInput("");
    }
  };

  const handleTyping = async (value: string) => {
    setMessageInput(value);
    if (!selectedChat || !currentUser) return;

    const channel = supabase.channel(`room:${selectedChat}`);
    try {
      await channel.track({
        user_id: currentUser.id,
        online_at: new Date().toISOString(),
        isTyping: value.length > 0
      });
    } catch (error) {
      console.error('Error updating typing status:', error);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-[#0E1621]">
      <ChatSidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        directMessages={directMessages}
        selectedChat={selectedChat}
        onChatSelect={onChatSelect}
      />

      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            <ChatHeader isTyping={isTyping} />
            <div className="flex-1 overflow-y-auto p-4">
              <MessageList
                messages={messages}
                userId={currentUser?.id}
                onReply={() => {}}
              />
            </div>
            <MessageInput
              messageInput={messageInput}
              setMessageInput={handleTyping}
              handleSend={handleSend}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[#6C7883]">
            Selecione um chat para começar
          </div>
        )}
      </div>
    </div>
  );
}