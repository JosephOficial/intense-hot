
import { memo, useEffect, useState, useCallback, useMemo } from "react";
import { useChatRoom } from "@/hooks/useChatRoom";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatRoomContent } from "./chat/ChatRoomContent";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FloatingPlayButton } from "./chat/FloatingPlayButton";
import { CountdownOverlay } from "./chat/CountdownOverlay";
import { useSharedCountdown } from "@/hooks/useSharedCountdown";
import { RoomSettings } from "./chat/RoomSettings";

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
}

export const ChatRoom = memo(function ChatRoom({ groupId, groupName }: ChatRoomProps) {

  const {
    messages,
    messageCount,
    onlineUsers,
    replyTo,
    setReplyTo,
    handleSendMessage,
    user,
    refetchMessages,
    isLoading
  } = useChatRoom(groupId);

  const { toast } = useToast();
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isTyping: false,
    isRecording: false
  });
  const [showSettings, setShowSettings] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  // Usar o hook de countdown compartilhado
  const { showCountdown, remainingTime, hideCountdown, startCountdown } = useSharedCountdown(groupId);

  // Verificar se o usuário é o criador da sala e adicionar como membro
  useEffect(() => {
    const checkCreatorAndJoinRoom = async () => {
      if (!user?.id) return;
      
      const { data } = await supabase
        .from('user_rooms')
        .select('creator_id')
        .eq('id', groupId)
        .single();
      
      setIsCreator(data?.creator_id === user.id);

      // Adicionar usuário como membro da sala (se ainda não for)
      const { data: existingMember } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', groupId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!existingMember) {
        await supabase
          .from('room_members')
          .insert({
            room_id: groupId,
            user_id: user.id,
            role: data?.creator_id === user.id ? 'admin' : 'member'
          });
      }
    };
    
    checkCreatorAndJoinRoom();

    // Remover usuário da sala quando sair
    return () => {
      if (user?.id) {
        supabase
          .from('room_members')
          .delete()
          .eq('room_id', groupId)
          .eq('user_id', user.id)
          .then(() => {
            console.log('[ChatRoom] User left room');
          });
      }
    };
  }, [user?.id, groupId]);

  // Memoize clear messages handler
  const handleClearMessages = useCallback(async () => {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('room_id', groupId);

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
  }, [groupId, refetchMessages, toast]);

  // Handler para quando a contagem regressiva terminar
  const handleCountdownComplete = useCallback(async () => {
    try {
      // Apaga todas as mensagens desta sala
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('room_id', groupId);

      if (error) {
        console.error('[ChatRoom] Erro ao apagar mensagens:', error);
        throw error;
      }

      await refetchMessages();
      await hideCountdown();

      toast({
        title: "Mensagens Limpas",
        description: "Todas as mensagens da sala foram removidas automaticamente",
      });
    } catch (error) {
      console.error('[ChatRoom] Erro na limpeza automática:', error);
      await hideCountdown();
    }
  }, [groupId, refetchMessages, hideCountdown, toast]);

  // Memoize reply handlers
  const handleReply = useCallback((message: any) => {
    setReplyTo(message);
  }, [setReplyTo]);

  const handleCancelReply = useCallback(() => {
    setReplyTo(null);
  }, [setReplyTo]);

  useEffect(() => {
    const channel = supabase.channel(`room_${groupId}`)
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
      })
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${groupId}`
        },
        () => {
          refetchMessages();
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await refetchMessages();
          
          // Track user presence only when they actually enter the room
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) return;

          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single();

          await channel.track({
            user_id: user.id,
            profile_data: profile,
            online_at: new Date().toISOString(),
            isTyping: false,
            isRecording: false
          });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, [groupId, refetchMessages]);

  return (
    <div className="flex h-screen flex-col bg-dark">
      <FloatingPlayButton />

      {showCountdown && (
        <CountdownOverlay 
          onComplete={handleCountdownComplete}
          startFrom={remainingTime}
        />
      )}

      <ChatHeader 
        groupName={groupName}
        onlineUsers={onlineUsers}
        messageCount={messageCount}
        onClearMessages={handleClearMessages}
        userStatus={userStatus}
        onOpenSettings={() => setShowSettings(true)}
        showSettings={isCreator}
        roomId={groupId}
      />

      <RoomSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        roomId={groupId}
        isCreator={isCreator}
        onStartCountdown={startCountdown}
      />

      <ChatRoomContent 
        messages={messages}
        userId={user?.id}
        replyTo={replyTo}
        onReply={handleReply}
        onSendMessage={handleSendMessage}
        onCancelReply={handleCancelReply}
        groupId={groupId}
        isLoading={isLoading}
      />
    </div>
  );
});
