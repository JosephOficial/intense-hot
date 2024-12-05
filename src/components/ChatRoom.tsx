import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

interface ChatRoomProps {
  groupId: string;
  groupName: string;
}

interface UserStatus {
  isTyping: boolean;
  isRecording: boolean;
}

interface PresenceState {
  presence_ref: string;
  user_id: string;
  online_at: string;
  isTyping: boolean;
  isRecording: boolean;
  profile?: {
    id: string;
    avatar_url?: string | null;
    full_name: string;
  };
}

export function ChatRoom({ groupId, groupName }: ChatRoomProps) {
  const {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages
  } = useChatRoom(groupId);
  
  const { toast } = useToast();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });
  const [onlineProfiles, setOnlineProfiles] = useState<Array<{
    id: string;
    avatar_url?: string | null;
    full_name: string;
  }>>([]);
  const [backgroundImage, setBackgroundImage] = useState<string>("https://images.unsplash.com/photo-1605810230434-7631ac76ec81");

  useEffect(() => {
    // Buscar a imagem de fundo atual do grupo
    const fetchBackgroundImage = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('background_image')
        .eq('group_id', groupId)
        .limit(1)
        .single();

      if (!error && data?.background_image) {
        setBackgroundImage(data.background_image);
      }
    };

    fetchBackgroundImage();

    const channel = supabase.channel(`room_${groupId}`);

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presences = Object.values(state).flat() as PresenceState[];
        
        const activeUser = presences.find((presence) => 
          presence.isTyping || presence.isRecording
        );

        if (activeUser) {
          setUserStatus({
            isTyping: activeUser.isTyping || false,
            isRecording: activeUser.isRecording || false
          });
        } else {
          setUserStatus({
            isTyping: false,
            isRecording: false
          });
        }

        // Update online profiles
        const profiles = presences
          .filter(presence => presence.profile)
          .map(presence => presence.profile!)
          .filter((profile, index, self) => 
            index === self.findIndex((p) => p.id === profile.id)
          );
        
        setOnlineProfiles(profiles);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [groupId]);

  const handleClearMessages = async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('group_id', groupId);

      if (error) throw error;
      
      await refetchMessages();
      
      toast({
        title: "Sucesso",
        description: "Todas as mensagens foram apagadas",
      });
    } catch (error) {
      console.error('Error clearing messages:', error);
      toast({
        title: "Erro",
        description: "Falha ao limpar mensagens",
        variant: "destructive",
      });
    }
  };

  const handleBackgroundChange = async (url: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ background_image: url })
        .eq('group_id', groupId);

      if (error) throw error;

      setBackgroundImage(url);
      toast({
        title: "Sucesso",
        description: "Imagem de fundo atualizada com sucesso!",
      });
    } catch (error) {
      console.error('Error updating background:', error);
      toast({
        title: "Erro",
        description: "Falha ao atualizar imagem de fundo",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-dark relative">
      <div 
        className="absolute inset-0 z-0 opacity-20"
        style={{ 
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      <div className="relative z-10 flex flex-col h-full">
        <ChatHeader 
          groupName={groupName}
          onlineUsers={onlineUsers}
          messageCount={messageCount}
          onClearMessages={handleClearMessages}
          userStatus={userStatus}
          onlineProfiles={onlineProfiles}
          onBackgroundChange={handleBackgroundChange}
          backgroundImage={backgroundImage}
          groupId={groupId}
        />

        <ChatRoomContent 
          messages={messages}
          userId={user?.id}
          replyTo={replyTo}
          onReply={setReplyTo}
          onSendMessage={handleSendMessage}
          onCancelReply={() => setReplyTo(null)}
          groupId={groupId}
        />
      </div>
    </div>
  );
}