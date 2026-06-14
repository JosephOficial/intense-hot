import { memo, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ChatHeader } from "./ChatHeader";
import { ChatRoomContent } from "./ChatRoomContent";
import { useToast } from "../ui/use-toast";
import { FloatingPlayButton } from "./FloatingPlayButton";
import { Message } from "./types";
import { ArrowLeft, Users, Settings } from "lucide-react";
import { Button } from "../ui/button";
import { GroupSettings } from "./GroupSettings";

interface GroupChatProps {
  groupId: string;
}

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
}

export const GroupChat = memo(function GroupChat({ groupId }: GroupChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [groupInfo, setGroupInfo] = useState<any>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [isCreator, setIsCreator] = useState(false);
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });
  
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fetch group info
  useEffect(() => {
    const fetchGroupInfo = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('user_groups')
        .select('*')
        .eq('id', groupId)
        .single();

      if (error) {
        console.error('Error fetching group:', error);
        return;
      }

      setGroupInfo(data);
      setIsCreator(data.creator_id === user?.id);
    };

    fetchGroupInfo();
  }, [groupId]);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('group_messages')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages: Message[] = data.map((msg: any) => ({
        id: msg.id,
        content: msg.content || '',
        sender: msg.user_id,
        timestamp: msg.created_at,
        type: msg.message_type,
        profile: msg.profile_data,
        file_url: msg.file_url,
        delivery_status: msg.delivery_status,
        replyTo: undefined
      }));

      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  // Get current user
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  // Subscribe to messages with specific event handlers
  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel(`group_${groupId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'group_messages',
        filter: `group_id=eq.${groupId}`
      }, (payload) => {
        console.log('[GroupChat] Real-time new message:', payload);
        
        const newMessage: Message = {
          id: payload.new.id,
          content: payload.new.content || '',
          sender: payload.new.user_id,
          timestamp: payload.new.created_at,
          type: payload.new.message_type,
          profile: payload.new.profile_data,
          file_url: payload.new.file_url,
          delivery_status: payload.new.delivery_status,
          replyTo: undefined
        };
        
        setMessages(prev => {
          // Check if message already exists to avoid duplicates
          if (prev.some(m => m.id === newMessage.id)) {
            return prev;
          }
          return [...prev, newMessage];
        });
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'group_messages',
        filter: `group_id=eq.${groupId}`
      }, () => {
        console.log('[GroupChat] Messages deleted, refetching...');
        fetchMessages();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId, fetchMessages]);

  // Send message handler
  const handleSendMessage = useCallback(async (
    content: string,
    type: string,
    fileUrl?: string
  ) => {
    if (!user) return;

    try {
      // Get user profile e verificar se é admin em paralelo
      const [profileResult, adminResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single(),
        supabase
          .from('user_roles')
          .select('role, line_color, text_color')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle()
      ]);

      const profile = profileResult.data;
      const adminInfo = adminResult.data;

      // Incluir cores do admin no profile_data se for admin
      const profileDataWithAdmin = {
        ...profile,
        isAdmin: !!adminInfo,
        adminLineColor: adminInfo?.line_color || '#ff0000',
        adminTextColor: adminInfo?.text_color || '#ffffff'
      };

      const { error } = await supabase
        .from('group_messages')
        .insert({
          group_id: groupId,
          user_id: user.id,
          content,
          message_type: type,
          file_url: fileUrl,
          profile_data: profileDataWithAdmin,
          reply_to: replyTo?.id
        });

      if (error) throw error;

      setReplyTo(null);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive"
      });
    }
  }, [user, groupId, replyTo, toast]);

  // Clear messages handler
  const handleClearMessages = useCallback(async () => {
    try {
      const { error } = await supabase
        .from('group_messages')
        .delete()
        .eq('group_id', groupId);

      if (error) throw error;

      await fetchMessages();

      toast({
        title: "Sucesso",
        description: "Todas as mensagens foram apagadas"
      });
    } catch (error) {
      console.error('Error clearing messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao limpar mensagens",
        variant: "destructive"
      });
    }
  }, [groupId, fetchMessages, toast]);

  const handleReply = useCallback((message: Message) => {
    setReplyTo(message);
  }, []);

  const handleCancelReply = useCallback(() => {
    setReplyTo(null);
  }, []);

  if (!groupInfo) {
    return (
      <div className="flex h-screen items-center justify-center bg-dark">
        <div className="text-white">Carregando grupo...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-dark">
      <FloatingPlayButton />

      {/* Custom Header for Groups */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-dark border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-3 flex-1">
            {groupInfo.image_url ? (
              <img
                src={groupInfo.image_url}
                alt={groupInfo.name}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
            )}
            <div className="flex-1">
              <h2 className="font-semibold text-white">{groupInfo.name}</h2>
              <p className="text-xs text-gray-400">
                {groupInfo.member_count} {groupInfo.member_count === 1 ? 'membro' : 'membros'}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            className="text-white hover:bg-white/10"
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <ChatRoomContent
        messages={messages}
        userId={user?.id}
        replyTo={replyTo}
        onReply={handleReply}
        onSendMessage={handleSendMessage}
        onCancelReply={handleCancelReply}
        groupId={groupId}
        isLoading={isLoading}
        scope="group"
      />

      <GroupSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        groupId={groupId}
        groupInfo={groupInfo}
        isCreator={isCreator}
        onUpdate={() => {
          // Refetch group info after updates
          const fetchGroupInfo = async () => {
            const { data } = await supabase
              .from('user_groups')
              .select('*')
              .eq('id', groupId)
              .single();
            if (data) setGroupInfo(data);
          };
          fetchGroupInfo();
        }}
      />
    </div>
  );
});
