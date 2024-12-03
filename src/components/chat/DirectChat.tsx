import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Message } from "./types";
import { ChatInput } from "./ChatInput";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { Button } from "../ui/button";
import { ChevronLeft, Flame } from "lucide-react";

export function DirectChat() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCount, setMessageCount] = useState(0);
  const [profile, setProfile] = useState<any>(null);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const user = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (userId) {
      fetchProfile();
      fetchMessages();
      
      // Subscribe to real-time updates for direct messages
      const channel = supabase
        .channel('direct_messages')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'direct_messages',
            filter: `or(and(sender_id.eq.${user?.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user?.id}))`,
          },
          (payload) => {
            const newMessage: Message = {
              id: payload.new.id,
              content: payload.new.content || payload.new.file_url || '',
              sender: payload.new.sender_id,
              timestamp: new Date(payload.new.created_at).toLocaleTimeString(),
              type: payload.new.type as Message["type"],
              profile: payload.new.profile_data,
            };
            setMessages((prev) => [...prev, newMessage]);
            setMessageCount(prev => prev + 1);
          }
        )
        .subscribe();

      // Track online presence
      const presenceChannel = supabase.channel(`room_${userId}_${user?.id}`)
        .on('presence', { event: 'sync' }, () => {
          const state = presenceChannel.presenceState();
          const online = new Set(Object.keys(state));
          setOnlineUsers(online);
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED' && user) {
            await presenceChannel.track({ 
              user_id: user.id,
              online_at: new Date().toISOString(),
            });
          }
        });

      return () => {
        supabase.removeChannel(channel);
        supabase.removeChannel(presenceChannel);
      };
    }
  }, [userId, user?.id]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchMessages = async () => {
    if (!user || !userId) return;

    try {
      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const messagesWithProfiles = await Promise.all(
        data.map(async (msg) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', msg.sender_id)
            .single();

          return {
            id: msg.id,
            content: msg.content || msg.file_url || '',
            sender: msg.sender_id,
            timestamp: new Date(msg.created_at).toLocaleTimeString(),
            type: msg.type as Message["type"],
            profile: profileData,
          };
        })
      );

      setMessages(messagesWithProfiles);
      setMessageCount(messagesWithProfiles.length);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!user || !userId) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      const { error } = await supabase
        .from('direct_messages')
        .insert({
          content: type === 'text' || type === 'emoji' ? content : null,
          file_url: fileUrl || null,
          sender_id: user.id,
          receiver_id: userId,
          type,
          profile_data: profile,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  };

  if (!profile) {
    return <div>Loading...</div>;
  }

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

          <div className="flex items-center flex-1">
            <div className="relative">
              <img
                src={profile?.avatar_url || "/placeholder.svg"}
                alt={profile?.username || "Usuário"}
                className="h-10 w-10 rounded-full object-cover"
              />
              {profile?.is_couple && (
                <Flame className="absolute -right-1 -bottom-1 h-4 w-4 text-primary" />
              )}
            </div>
            <div className="ml-3 flex flex-col">
              <span className="font-semibold text-white">
                {profile?.username || "Usuário"}
                {profile?.is_couple && " 🔥 INTENSE"}
              </span>
              <span className="text-sm text-gray-400">
                {onlineUsers.has(userId || "") ? "Online" : "Offline"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <MessageList 
        messages={messages}
        userId={user?.id}
        onReply={() => {}}
      />

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        <ChatInput
          groupId={userId || ""}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}