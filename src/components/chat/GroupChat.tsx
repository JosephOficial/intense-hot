import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { GroupManagementDialog } from "./GroupManagementDialog";
import { MediaPreviewDialog } from "./MediaPreviewDialog";
import { Message } from "./types";
import { Loader2, ArrowLeft, Users, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GroupInfo {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  member_count: number;
  creator_id: string;
  is_admin: boolean;
}

export function GroupChat() {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [groupInfo, setGroupInfo] = useState<GroupInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [showGroupManagement, setShowGroupManagement] = useState(false);
  const [showMediaPreview, setShowMediaPreview] = useState(false);
  const [mediaToPreview, setMediaToPreview] = useState<File | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    if (groupId) {
      fetchGroupInfo();
      fetchMessages();
      subscribeToMessages();
      getCurrentUser();
    }
  }, [groupId]);

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);
  };

  const fetchGroupInfo = async () => {
    if (!groupId) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get group info and check if user is a member
      const { data: memberInfo, error: memberError } = await supabase
        .from('group_members')
        .select(`
          role,
          user_groups!inner(
            id,
            name,
            description,
            image_url,
            member_count,
            creator_id
          )
        `)
        .eq('group_id', groupId)
        .eq('user_id', user.id)
        .single();

      if (memberError) {
        toast({
          title: "Erro",
          description: "Você não tem acesso a este grupo",
          variant: "destructive",
        });
        navigate('/chat');
        return;
      }

      const group = memberInfo.user_groups;
      setGroupInfo({
        id: group.id,
        name: group.name,
        description: group.description,
        image_url: group.image_url,
        member_count: group.member_count,
        creator_id: group.creator_id,
        is_admin: memberInfo.role === 'admin' || group.creator_id === user.id
      });
    } catch (error) {
      console.error('Error fetching group info:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar informações do grupo",
        variant: "destructive",
      });
    }
  };

  const fetchMessages = async () => {
    if (!groupId) return;

    setLoading(true);
    try {
      const { data: messages, error } = await supabase
        .from('group_messages')
        .select(`
          id,
          content,
          created_at,
          user_id,
          file_url,
          message_type,
          reply_to,
          profile_data
        `)
        .eq('group_id', groupId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Transform messages to match the Message interface
      const transformedMessages: Message[] = messages?.map(msg => ({
        id: msg.id,
        content: msg.content || '',
        sender: msg.user_id,
        timestamp: msg.created_at,
        type: msg.message_type as any,
        file_url: msg.file_url || undefined,
        profile: msg.profile_data ? {
          id: (msg.profile_data as any)?.id || '',
          user_id: (msg.profile_data as any)?.user_id || '',
          username: (msg.profile_data as any)?.username || '',
          avatar_url: (msg.profile_data as any)?.avatar_url || '',
          full_name: (msg.profile_data as any)?.full_name || ''
        } : undefined,
        replyTo: undefined // TODO: Handle reply messages
      })) || [];

      setMessages(transformedMessages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao carregar mensagens",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    if (!groupId) return;

    const channel = supabase
      .channel(`group_${groupId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'group_messages',
        filter: `group_id=eq.${groupId}`
      }, (payload) => {
        const newMessage: Message = {
          id: payload.new.id,
          content: payload.new.content || '',
          sender: payload.new.user_id,
          timestamp: payload.new.created_at,
          type: payload.new.message_type as any,
          file_url: payload.new.file_url || undefined,
          profile: payload.new.profile_data
        };
        
        setMessages(prev => [...prev, newMessage]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSendMessage = async (content: string, type: string, fileUrl?: string) => {
    if (!groupId || !currentUser) return;

    try {
      // Get user profile for message
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, user_id, username, avatar_url, full_name')
        .eq('user_id', currentUser.id)
        .single();

      const messageData = {
        content,
        user_id: currentUser.id,
        group_id: groupId,
        message_type: type,
        file_url: fileUrl || null,
        profile_data: profile || null,
        reply_to: replyTo?.id || null
      };

      const { data, error } = await supabase
        .from('group_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) throw error;

      // Clear reply state
      setReplyTo(null);
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mensagem",
        variant: "destructive",
      });
    }
  };

  const handleMediaPreview = (file: File) => {
    setMediaToPreview(file);
    setShowMediaPreview(true);
  };

  if (loading || !groupInfo) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1A1F2C]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-[#1A1F2C]">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-[#1A1F2C] border-b border-white/10">
        <div className="flex items-center p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/chat')}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="ml-3 flex-1 flex items-center">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mr-3">
              {groupInfo.image_url ? (
                <img
                  src={groupInfo.image_url}
                  alt={groupInfo.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <Users className="h-5 w-5 text-primary" />
              )}
            </div>

            <div className="flex-1">
              <h2 className="font-semibold text-white">
                {groupInfo.name}
              </h2>
              <p className="text-sm text-gray-400">
                {groupInfo.member_count} membros
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowGroupManagement(true)}
            className="text-white hover:bg-white/10"
          >
            <Info className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 pt-20 pb-20">
        <MessageList 
          messages={messages}
          userId={currentUser?.id}
          onReply={setReplyTo}
        />
      </div>

      {/* Input */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1A1F2C] border-t border-white/10 p-4">
        <ChatInput
          groupId={groupId}
          onSendMessage={handleSendMessage}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
        />
      </div>

      {/* Group Management Dialog */}
      <GroupManagementDialog
        open={showGroupManagement}
        onOpenChange={setShowGroupManagement}
        groupInfo={groupInfo}
        onGroupUpdated={fetchGroupInfo}
      />

      {/* Media Preview Dialog */}
      <MediaPreviewDialog
        open={showMediaPreview}
        onOpenChange={setShowMediaPreview}
        media={mediaToPreview}
        onSend={(content, type, fileUrl) => {
          handleSendMessage(content, type, fileUrl);
          setShowMediaPreview(false);
          setMediaToPreview(null);
        }}
      />
    </div>
  );
}